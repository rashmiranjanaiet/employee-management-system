# Daymark in Visual Studio Code

[Project home](README.md) · [Keep your records with MySQL](deployment_guide.md) · [Architecture](architecture_overview.md)

For the fastest start, open the folder containing `pom.xml` and `frontend`, choose **Terminal → New Terminal**, then run `node scripts/demo.mjs`. Wait for Vite and open [http://127.0.0.1:5173](http://127.0.0.1:5173). Choose **Admin**.

## 1. Check the tools

Use macOS Terminal or a VS Code terminal. Run one line at a time. Skip the installation steps for tools you already have.

```bash
git --version
node --version
npm --version
java -version
javac -version
```

Use **JDK 21** and **Node.js 24** with its bundled npm. Node.js 26 also works on the development Mac. Maven downloads automatically through the checked-in wrapper. The demo uses H2 and needs no separate database.

### macOS

If Git is missing, install the command line tools and finish the installer before continuing.

```bash
xcode-select --install
```

If you have Homebrew and need the development tools, run the appropriate lines below. Otherwise, use the installers for [JDK 21](https://adoptium.net/temurin/releases/?version=21), [Node.js](https://nodejs.org/en/download) or [VS Code](https://code.visualstudio.com/download).

```bash
brew install --cask temurin@21
brew install node@24
brew install --cask visual-studio-code
```

If you installed `node@24` with Homebrew, make it available in your current terminal.

```bash
export PATH="$(brew --prefix node@24)/bin:$PATH"
node --version
npm --version
```

The launcher selects JDK 21 on macOS. For manual Maven commands, run these lines in the same terminal. This also works if `java -version` normally shows another version.

```bash
/usr/libexec/java_home -V
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
export PATH="$JAVA_HOME/bin:$PATH"
java -version
javac -version
```

To enable `code .`, open VS Code, press **Cmd+Shift+P**, and run **Shell Command: Install 'code' command in PATH**. Reopen the terminal. The macOS commands below use `open` so this step is optional.

### Windows PowerShell

Install the missing programs and reopen PowerShell afterward.

```powershell
winget install --id Git.Git -e
winget install --id Microsoft.OpenJDK.21 -e
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Microsoft.VisualStudioCode -e
```

Repeat the version checks. If PowerShell blocks `npm`, use `npm.cmd` in its place. For Maven commands, use `.\mvnw.cmd` in place of `./mvnw`.

## 2. Open one working folder

**Choose one option.** Clone once. When the folder already exists, open it and pull updates as described in step 5.

### A. Fresh clone on macOS

```bash
mkdir -p "$HOME/Projects"
cd "$HOME/Projects"
git clone https://github.com/rashmiranjanaiet/employee-management-system.git
cd employee-management-system
open -a "Visual Studio Code" .
```

### B. Existing download on the development Mac

This folder is already connected to the GitHub repository.

```bash
cd "$HOME/Downloads/employee-management-system-main"
open -a "Visual Studio Code" .
```

### C. Fresh clone on Windows

```powershell
Set-Location $HOME
git clone https://github.com/rashmiranjanaiet/employee-management-system.git
Set-Location employee-management-system
code .
```

### D. Fresh clone on Linux

With Git, Node.js, JDK 21 and VS Code installed, run these commands.

```bash
mkdir -p "$HOME/Projects"
cd "$HOME/Projects"
git clone https://github.com/rashmiranjanaiet/employee-management-system.git
cd employee-management-system
code .
```

In VS Code, select **Terminal → New Terminal**. The following commands confirm the folder, branch and remote.

```bash
git rev-parse --show-toplevel
git status -sb
git remote -v
```

The branch should be `main`. The `origin` URL should end in `rashmiranjanaiet/employee-management-system.git`. A ZIP from GitHub lacks the `.git` directory. If Git reports that error, keep your ZIP folder for reference and use the fresh clone steps.

## 3. Start and stop

In the project root, run this command **or** choose **Terminal → Run Task → Daymark: Start local demo**. Use only one of them.

```bash
node scripts/demo.mjs
```

The first run needs internet access to download Maven dependencies and frontend packages. The launcher checks the npm lockfile, packages the Java API, starts it on port 8080 and starts Vite on port 5173. Leave the terminal open.

1. Wait for `Local: http://127.0.0.1:5173/`.
2. Open [the sign-in screen](http://127.0.0.1:5173). Use a demo button or type `admin` and `daymark123`.
3. Check for **36 total employees**, **34 active employees** and **5 departments** on a fresh admin dashboard.
4. To stop, click the running terminal and press **Ctrl+C**. To restart, run `node scripts/demo.mjs` again.

**The demo resets whenever the Java API stops.** Use the [persistent setup](deployment_guide.md) before entering records you want to keep. GitHub stores source files and documentation. It does not store the running database or local credentials.

## 4. Try the app

### Try a complete leave request

1. On the sign-in page choose **Employee**. Under **Attendance**, click **Check In** and then **Check Out**.
2. Open **Leave requests → Apply Leave or WFH**. Choose a future date, enter a reason and click **Submit**.
3. Use **Sign out** at the bottom of the sidebar. Keep the server running.
4. Sign in with **Manager**, open **Leave requests → Pending Approvals**, and choose **Approve**.
5. Return as **Employee** and check **My Requests**. The request should show **Approved**.

### Create an employee and export a report

1. Choose **Admin**. On the overview click **Add employee**. Enter a unique test email, job title, salary in INR, department and hire date. Choose **Save Profile**.
2. Search for the name in **Employees**. Use the eye icon to open the profile. Choose **Set Login Account** if this person should be able to sign in.
3. Open **Overview**, choose **Last 12 months**, then click **Export CSV**. Open `daymark-overview.csv` from your browser's downloads.

## 5. Pull the latest version next time

Open the same folder in VS Code. Stop any running demo with **Ctrl+C**. Check your local work first.

```bash
git status --short
```

If the command lists changes, save them using step 7 before switching branches. With a clean working tree, run the following.

```bash
git switch main
git pull --ff-only origin main
node scripts/demo.mjs
```

The launcher reinstalls frontend dependencies when the lockfile changes. If Git reports diverging branches, keep your work intact and inspect both histories.

```bash
git fetch origin
git log --oneline --left-right main...origin/main
```

## 6. Edit and test the project

For frontend hot reload and Java development, stop the launcher first. Open two terminals at the repository root.

**Terminal 1** runs Spring Boot. On macOS select JDK 21 with the exports in step 1 first.

```bash
./mvnw spring-boot:run "-Dspring-boot.run.profiles=demo"
```

On Windows use this equivalent command.

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"
```

**Terminal 2** runs React. Open the local URL from step 3. Stop each terminal separately with **Ctrl+C**.

```bash
cd frontend
npm ci
npm run dev -- --mode demo
```

**Check your changes** from a fresh terminal in the project root after stopping the servers. On Windows replace the first command with `.\mvnw.cmd verify`.

```bash
./mvnw verify
npm --prefix frontend ci
npm --prefix frontend run lint
npm --prefix frontend run build
```

The backend tests use a temporary H2 database. The Java archive goes in `target` and the built web files go in `frontend/dist`. Git ignores both directories. **Extensions → Show Recommended Extensions** lists Java and ESLint support for VS Code.

## 7. Save and push a future change

For a new change, start on an up-to-date `main`, then create a branch. Choose a new branch name each time. If you already have uncommitted edits on `main`, the new branch carries them over.

```bash
git switch -c feature/directory-update
git status --short
git diff
```

After editing and testing, stage just the paths you changed. The following example uses the project README. Replace that path and the commit message with your own.

```bash
git add README.md
git diff --cached
git commit -m "Clarify the local startup instructions"
git push -u origin feature/directory-update
```

If Git needs authentication, sign in with the GitHub CLI using the repository owner's account, then retry the push.

```bash
gh auth login
gh auth setup-git
gh auth status
```

Open [the repository](https://github.com/rashmiranjanaiet/employee-management-system), choose **Compare & pull request**, review the changes and merge when ready. Then repeat step 5.

## Troubleshooting

| What happened | What to do |
| --- | --- |
| `code` command missing | On Mac run `open -a "Visual Studio Code" .` or use **File → Open Folder**. |
| `node` or `npm` missing in VS Code | Restart VS Code after installation. Run the Node PATH command from step 1 if using Homebrew's versioned formula. |
| `release version 21 not supported` | Check `./mvnw -v` and select JDK 21 as shown in step 1. |
| `Permission denied: ./mvnw` | On macOS or Linux run `chmod +x mvnw` in the project root. |
| No local address appears | Read the first error in the terminal. Check internet access during the first installation. |
| Sign-in fails or the API returns 502 | Open the Vite address on port 5173. Verify that the Java terminal is running the demo profile. Restart both services after changing a Java file when using the launcher. |
| No demo buttons | Use `node scripts/demo.mjs` from the root. The persistent and production builds use their own login credentials. |
| Changes disappeared after restart | H2 sample data is temporary. For saved records use the [MySQL guide](deployment_guide.md). |
| `git pull` reports local modifications | Run `git status` and `git diff`. Keep your changes on a branch using step 7. |

For **port already in use**, identify the application and stop the previous instance from its own terminal before starting another one.

```bash
lsof -nP -iTCP:8080 -sTCP:LISTEN
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

On Windows PowerShell use the following.

```powershell
Get-NetTCPConnection -LocalPort 8080,5173 -State Listen
```

For a **failed package install**, stop the running services and rebuild generated files from the repository root. This leaves source files and Docker volumes in place. On Windows use `.\mvnw.cmd clean verify` for the Maven command.

```bash
npm --prefix frontend ci
./mvnw clean verify
node scripts/demo.mjs
```
