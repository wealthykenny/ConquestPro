import axios from 'axios';
import fs from 'fs';
import path from 'path';

interface CommitFile {
  path: string;
  content: string;
}

export async function commitToGithub(
  token: string,
  owner: string,
  repo: string,
  branch: string,
  message: string,
  files: CommitFile[]
) {
  const authHeader = { Authorization: `token ${token}` };
  const baseUrl = `https://api.github.com/repos/${owner}/${repo}`;

  try {
    // 1. Get the latest commit SHA of the branch
    const branchRes = await axios.get<any>(`${baseUrl}/branches/${branch}`, { headers: authHeader });
    const latestCommitSha = branchRes.data.commit.sha;

    // 2. Get the tree SHA of the latest commit
    const commitRes = await axios.get<any>(`${baseUrl}/git/commits/${latestCommitSha}`, { headers: authHeader });
    const baseTreeSha = commitRes.data.tree.sha;

    // 3. Create blobs for each file
    const treeItems = await Promise.all(
      files.map(async (file) => {
        const blobRes = await axios.post<any>(
          `${baseUrl}/git/blobs`,
          { content: file.content, encoding: 'utf-8' },
          { headers: authHeader }
        );
        return {
          path: file.path,
          mode: '100644',
          type: 'blob',
          sha: blobRes.data.sha,
        };
      })
    );

    // 4. Create a new tree
    const treeRes = await axios.post<any>(
      `${baseUrl}/git/trees`,
      { base_tree: baseTreeSha, tree: treeItems },
      { headers: authHeader }
    );
    const newTreeSha = treeRes.data.sha;

    // 5. Create a new commit
    const newCommitRes = await axios.post<any>(
      `${baseUrl}/git/commits`,
      { message, tree: newTreeSha, parents: [latestCommitSha] },
      { headers: authHeader }
    );
    const newCommitSha = newCommitRes.data.sha;

    // 6. Update the branch reference
    await axios.patch(
      `${baseUrl}/git/refs/heads/${branch}`,
      { sha: newCommitSha },
      { headers: authHeader }
    );

    return { success: true, commitSha: newCommitSha };
  } catch (error: any) {
    console.error('GitHub Commit Error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || error.message);
  }
}

export function getAllFiles(dirPath: string, arrayOfFiles: string[] = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    if (fs.statSync(path.join(dirPath, file)).isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'dist') {
        arrayOfFiles = getAllFiles(path.join(dirPath, file), arrayOfFiles);
      }
    } else {
      arrayOfFiles.push(path.join(dirPath, file));
    }
  });

  return arrayOfFiles;
}
