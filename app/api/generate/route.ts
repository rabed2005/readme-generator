import { NextRequest, NextResponse } from 'next/server';
import { Anthropic } from '@anthropic-ai/sdk';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { simpleGit } from 'simple-git';

const client = new Anthropic();

interface GenerateRequest {
  repoUrl: string;
  description?: string;
  techStack?: string[];
}

async function extractRepoInfo(repoPath: string): Promise<string> {
  try {
    const files: Record<string, string> = {};

    // Read package.json if it exists
    const packageJsonPath = path.join(repoPath, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      files['package.json'] = fs.readFileSync(packageJsonPath, 'utf-8').slice(0, 1500);
    }

    // Read requirements.txt if it exists
    const requirementsPath = path.join(repoPath, 'requirements.txt');
    if (fs.existsSync(requirementsPath)) {
      files['requirements.txt'] = fs.readFileSync(requirementsPath, 'utf-8').slice(0, 1000);
    }

    // Read setup.py if it exists
    const setupPath = path.join(repoPath, 'setup.py');
    if (fs.existsSync(setupPath)) {
      files['setup.py'] = fs.readFileSync(setupPath, 'utf-8').slice(0, 1000);
    }

    // Read Cargo.toml if it exists (Rust)
    const cargoPath = path.join(repoPath, 'Cargo.toml');
    if (fs.existsSync(cargoPath)) {
      files['Cargo.toml'] = fs.readFileSync(cargoPath, 'utf-8').slice(0, 1000);
    }

    // Read go.mod if it exists (Go)
    const goModPath = path.join(repoPath, 'go.mod');
    if (fs.existsSync(goModPath)) {
      files['go.mod'] = fs.readFileSync(goModPath, 'utf-8').slice(0, 500);
    }

    // Get file tree structure
    const fileTree = buildFileTree(repoPath, '', 0, 3);

    // Try to find the main source file
    let mainFile = '';
    const srcDirs = ['src', 'lib', 'app', '.'];
    for (const dir of srcDirs) {
      const srcPath = path.join(repoPath, dir);
      if (fs.existsSync(srcPath) && fs.statSync(srcPath).isDirectory()) {
        const files = fs.readdirSync(srcPath);
        for (const file of files) {
          if (['.ts', '.tsx', '.js', '.jsx', '.py', '.go', '.rs'].some(ext => file.endsWith(ext))) {
            const filePath = path.join(srcPath, file);
            if (fs.statSync(filePath).isFile()) {
              mainFile = fs.readFileSync(filePath, 'utf-8').slice(0, 2000);
              break;
            }
          }
        }
        if (mainFile) break;
      }
    }

    const repoInfo = `
File Structure:
${fileTree}

Package/Config Files:
${Object.entries(files)
  .map(([name, content]) => `\n${name}:\n${content}`)
  .join('\n')}

${mainFile ? `\nSample Source File:\n${mainFile}` : ''}
`;

    return repoInfo;
  } catch (error) {
    console.error('Error extracting repo info:', error);
    return 'Could not fully analyze repository structure.';
  }
}

function buildFileTree(dir: string, prefix: string, depth: number, maxDepth: number): string {
  if (depth > maxDepth) return '';

  let tree = '';
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const filtered = entries.filter(
      e => !e.name.startsWith('.') && e.name !== 'node_modules' && e.name !== '.git'
    );

    filtered.forEach((entry, index) => {
      const isLast = index === filtered.length - 1;
      const symbol = isLast ? '└── ' : '├── ';
      tree += `${prefix}${symbol}${entry.name}\n`;

      if (entry.isDirectory() && depth < maxDepth) {
        const extension = isLast ? '    ' : '│   ';
        tree += buildFileTree(
          path.join(dir, entry.name),
          prefix + extension,
          depth + 1,
          maxDepth
        );
      }
    });
  } catch (error) {
    // Silently skip directories we can't read
  }

  return tree;
}

async function generateReadme(
  repoInfo: string,
  description: string,
  techStack: string[]
): Promise<string> {
  const systemPrompt = `You are an expert technical writer who creates clear, comprehensive README files for software projects.

Your READMEs should:
- Be clear and concise but comprehensive
- Include: Overview, Installation, Usage, Features, Tech Stack, Contributing, License
- Use proper Markdown formatting with headers, code blocks, and lists
- Be beginner-friendly but technically accurate
- Include example usage code where appropriate
- Add badges for license and tech stack if relevant

Generate ONLY the README markdown content, nothing else.`;

  const userPrompt = `Generate a comprehensive README.md for a GitHub project with the following information:

${description ? `Project Description: ${description}` : 'Infer the project purpose from the code structure below.'}

${techStack.length > 0 ? `Tech Stack: ${techStack.join(', ')}` : 'Infer the tech stack from the files below.'}

Repository Analysis:
${repoInfo}

Create a well-structured, professional README that would be ready to publish immediately.`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: userPrompt,
      },
    ],
    system: systemPrompt,
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  return content.text;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();

    if (!body.repoUrl) {
      return NextResponse.json({ error: 'Repository URL is required' }, { status: 400 });
    }

    // Validate repo URL format
    if (!body.repoUrl.includes('github.com')) {
      return NextResponse.json(
        { error: 'Only GitHub repositories are supported' },
        { status: 400 }
      );
    }

    // Create temp directory
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-gen-'));

    try {
      // Clone repo (shallow to save bandwidth)
      const git = simpleGit();
      await git.clone(body.repoUrl, tempDir, ['--depth', '1', '--single-branch']);

      // Extract repo information
      const repoInfo = await extractRepoInfo(tempDir);

      // Generate README
      const readme = await generateReadme(
        repoInfo,
        body.description || '',
        body.techStack || []
      );

      // Clean up temp directory
      fs.rmSync(tempDir, { recursive: true, force: true });

      return NextResponse.json({
        success: true,
        readme,
      });
    } catch (error) {
      // Clean up on error
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }

      console.error('Generation error:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to generate README';

      if (errorMessage.includes('Repository not found')) {
        return NextResponse.json(
          { error: 'Repository not found. Please check the URL.' },
          { status: 404 }
        );
      }

      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
