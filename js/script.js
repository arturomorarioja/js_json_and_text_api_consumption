import { BASE_URL_REST, BASE_URL_TEXT } from './env.js';

document.querySelector('#frmUser').addEventListener('submit', (e) => {
    e.preventDefault();

    const username = e.target.txtUsername.value.trim();

    fetch(`${BASE_URL_REST}/users/${username}/repos`)
    .then(response =>
        response.json().then(data => ({
            status: response.status,
            data
        }))
    )
    .then(result => {
        const errorSection = document.querySelector('#error');
        if (result.status !== 200) {
            errorSection.querySelector('p').innerText = result.data?.message;
            errorSection.classList.remove('hidden');
        } else {
            errorSection.classList.add('hidden');
            showRepos(result.data);
        }
    })
    .catch(error => console.log(error));
});

const showRepos = (data) => {
    const fragment = document.createDocumentFragment();
    data?.forEach(repo => {
        const repoCard = document.querySelector('#repo').content.cloneNode(true);
        const repoButton = repoCard.querySelector('.repo-name > button');
        repoButton.innerText = repo.name;
        repoButton.addEventListener('click', function() {
            showRepoFiles(repo, repo.owner.login, this);
        });

        repoCard.querySelector('.repo-description').innerText = repo.description;
        repoCard.querySelector('.repo-created-at').innerText = repo.created_at;

        fragment.appendChild(repoCard);
    });
    const repoSection = document.querySelector('#repos');
    repoSection.innerHTML = '';
    repoSection.appendChild(fragment);
};

const showRepoFiles = function(repo, username, button) {
    const existingList = button.closest('article').querySelector('ul');
    if (existingList) { existingList.remove(); }

    fetch(`${BASE_URL_REST}/repos/${username}/${repo.name}/contents`)
    .then(response => response.json())
    .then(data => {
        showFileOrDirectory(data, repo.name, username, button, repo.default_branch);
    })
    .catch(error => console.log(error));
};

const showDirectoryContent = (filePath, repoName, username, button, defaultBranch) => {
    fetch(`${BASE_URL_REST}/repos/${username}/${repoName}/contents/${filePath}`)
    .then(response => response.json())
    .then(data => {
        showFileOrDirectory(data, repoName, username, button, defaultBranch);
    })
    .catch(error => console.log(error));
};

const showFileContent = (filePath, defaultBranch, repoName, username, button) => {
    const existingFileContent = button.closest('article').querySelector('.repo-file-content');
    if (existingFileContent) { existingFileContent.remove(); }

    fetch(`${BASE_URL_TEXT}/${username}/${repoName}/${defaultBranch}/${filePath}`)
    .then(response => response.text())
    .then(data => {
        const fileContent = document.querySelector('#file-content').content.cloneNode(true);
        fileContent.querySelector('p').innerText = data;

        button.parentElement.appendChild(fileContent);
    })
    .catch(error => console.log(error));
};

const showFileOrDirectory = (data, repoName, username, button, defaultBranch = '') => {
    const fragment = document.createDocumentFragment();
    data?.forEach(file => {
        const fileCard = document.querySelector('#file').content.cloneNode(true);
        const fileButton = fileCard.querySelector('button');

        const filePath = file.path;
        if (file.type === 'dir') {
            fileButton.innerText = `+ ${file.name}`;
            fileButton.addEventListener('click', function() {
                showDirectoryContent(filePath, repoName, username, this, defaultBranch);
            });
        } else {
            fileButton.innerText = file.name;
            fileButton.addEventListener('click', function() {
                showFileContent(filePath, defaultBranch, repoName, username, this);
            });
        }
        fragment.appendChild(fileCard);
    });

    const repoList = document.createElement('ul');
    repoList.appendChild(fragment);

    if (button.innerText.substring(0, 1) === '+') {
        button.parentElement.appendChild(repoList);
    } else {
        button.closest('article').querySelector('.repo-files').appendChild(repoList);
    }
};