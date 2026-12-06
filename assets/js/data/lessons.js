/*
 * Lesson content for the static site.
 * 8 topics x 4 parts. Each part is a list of blocks the page renders:
 *   { p }      paragraph (may contain <code> and <strong>)
 *   { h }      small heading
 *   { ul } / { ol }  list items (same inline HTML as p)
 *   { code }   code sample, shown as plain text (escaped when rendered)
 *   { note }   highlighted tip
 * Written for this site from the sources listed under each part.
 */
export const LESSONS = [
  {
    id: 201,
    title: 'GitHub Basics',
    level: 'Beginner',
    desc: 'Version control basics and working on shared code.',
    img: 'github_mastery.webp',
    parts: [
      {
        title: 'What Git and GitHub are',
        minutes: 5,
        blocks: [
          { p: '<strong>Git</strong> is a version control system. It saves snapshots of your project over time, so you can see what changed, who changed it and why, and go back to an earlier version when something breaks. Git runs on your own computer and works without an internet connection.' },
          { p: '<strong>GitHub</strong> is a website that hosts Git repositories online. It adds the parts that make teamwork easier: sharing code, reviewing each other\'s changes, and tracking bugs and tasks. You can use Git without GitHub, but GitHub is built on Git.' },
          { h: 'Words you will see everywhere' },
          { ul: [
            '<strong>Repository (repo):</strong> a project folder that Git tracks. The full history lives in a hidden <code>.git</code> folder inside it.',
            '<strong>Commit:</strong> one saved snapshot, with a message, an author and a date.',
            '<strong>Branch:</strong> a named line of commits, so you can work on something without touching the main version.',
            '<strong>Remote:</strong> another copy of the repository, usually the one on GitHub.'
          ] },
          { h: 'First-time setup' },
          { p: 'Tell Git who you are once per computer. Every commit you make records this name and email.' },
          { code: 'git --version\ngit config --global user.name "Your Name"\ngit config --global user.email "you@example.com"\ngit config --global init.defaultBranch main' },
          { note: 'Use the same email address as your GitHub account so your commits are linked to your profile.' }
        ],
        tryIt: 'Install Git, run the four commands above, then create a free GitHub account.',
        sources: [
          { title: 'Pro Git: What is Git?', url: 'https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F' },
          { title: 'Pro Git: First-Time Git Setup', url: 'https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup' },
          { title: 'GitHub Docs: About GitHub and Git', url: 'https://docs.github.com/en/get-started/start-your-journey/about-github-and-git' }
        ]
      },
      {
        title: 'Your first commits',
        minutes: 7,
        blocks: [
          { p: 'Every file in a repository is either <strong>untracked</strong> (Git ignores it so far) or <strong>tracked</strong>. A tracked file can be unmodified, modified, or <strong>staged</strong>, which means it is ready to go into the next commit. <code>git status</code> tells you which state each file is in, so run it often.' },
          { p: 'The everyday loop is: edit files, stage the ones you want with <code>git add</code>, then save the snapshot with <code>git commit</code>. Staging lets you choose exactly what goes into each commit, so one commit can hold one logical change.' },
          { code: 'mkdir notes && cd notes\ngit init\necho "# My notes" > README.md\ngit status            # README.md is untracked\ngit add README.md\ngit commit -m "Add README"\ngit log --oneline     # one line per commit' },
          { h: 'Seeing what changed' },
          { ul: [
            '<code>git diff</code> shows changes you have not staged yet.',
            '<code>git diff --staged</code> shows what will go into the next commit.',
            '<code>git log --oneline</code> lists commits, newest first.'
          ] },
          { h: 'Files that should never be committed' },
          { p: 'Create a <code>.gitignore</code> file before your first commit. Typical entries are dependency folders, build output and files with passwords.' },
          { code: 'node_modules/\n.env\n*.log\n.DS_Store' },
          { note: 'Write commit messages as a short command: "Add login form", "Fix typo in README". Someone reading the history should understand the change without opening the code.' }
        ],
        tryIt: 'Make three small commits in a test folder, then run git log --oneline and git diff HEAD~1 to see the last change.',
        sources: [
          { title: 'Pro Git: Recording Changes to the Repository', url: 'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository' },
          { title: 'Pro Git: Viewing the Commit History', url: 'https://git-scm.com/book/en/v2/Git-Basics-Viewing-the-Commit-History' }
        ]
      },
      {
        title: 'Branches and merging',
        minutes: 7,
        blocks: [
          { p: 'A branch in Git is a lightweight pointer to a commit, so creating one is instant. Make a branch for each task. The main branch stays working while you experiment, and you merge your branch back when the task is done.' },
          { code: 'git switch -c add-contact-page   # create a branch and move to it\n# edit files, then\ngit add .\ngit commit -m "Add contact page"\ngit switch main\ngit merge add-contact-page\ngit branch -d add-contact-page   # delete it once merged' },
          { p: 'Older tutorials use <code>git checkout -b</code> for the same thing. <code>git switch</code> is the newer command that only handles branches, which makes it harder to run the wrong thing by accident.' },
          { h: 'Merge conflicts' },
          { p: 'If two branches changed the same lines of the same file, Git cannot decide which version wins. It stops and marks the file:' },
          { code: '<<<<<<< HEAD\n<h1>Welcome</h1>\n=======\n<h1>Welcome to the toolkit</h1>\n>>>>>>> add-contact-page' },
          { ol: [
            'Open the file and keep the text you want (it can be a mix of both).',
            'Delete the <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> marker lines.',
            'Run <code>git add</code> on the file, then <code>git commit</code> to finish the merge.'
          ] },
          { note: 'Small, short-lived branches cause fewer conflicts. Merge main into your branch now and then if your work takes several days.' }
        ],
        tryIt: 'Create two branches that edit the same line of README.md, merge both into main, and resolve the conflict.',
        sources: [
          { title: 'Pro Git: Branches in a Nutshell', url: 'https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell' },
          { title: 'Pro Git: Basic Branching and Merging', url: 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging' }
        ]
      },
      {
        title: 'Working with others on GitHub',
        minutes: 8,
        blocks: [
          { p: 'To work on a project hosted on GitHub, you <strong>clone</strong> it to get a local copy, <strong>push</strong> your commits up to GitHub, and <strong>pull</strong> other people\'s commits down.' },
          { code: 'git clone https://github.com/OWNER/REPO.git\ncd REPO\ngit switch -c fix-readme-typo\n# edit README.md\ngit add README.md\ngit commit -m "Fix typo in README"\ngit push -u origin fix-readme-typo' },
          { h: 'Pull requests' },
          { p: 'A pull request (PR) proposes merging your branch into another branch, usually main. GitHub shows the exact differences, and teammates can comment on specific lines, ask for changes, or approve. Automated checks such as tests can run on the PR before anyone merges it.' },
          { h: 'GitHub flow' },
          { ol: [
            'Create a branch with a short, clear name.',
            'Commit and push your changes to that branch.',
            'Open a pull request that says what changed and why.',
            'Respond to review comments with more commits.',
            'Merge when it is approved, then delete the branch.'
          ] },
          { note: 'Write <code>Closes #12</code> in the pull request description and GitHub will close issue 12 automatically when the PR merges.' },
          { p: 'Before starting new work, update your local main with <code>git switch main</code> and <code>git pull</code>, so your branch starts from the latest code.' }
        ],
        tryIt: 'Create a repository on GitHub, push a branch to it, open a pull request against main, and merge it yourself.',
        sources: [
          { title: 'GitHub Docs: About pull requests', url: 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests' },
          { title: 'GitHub Docs: GitHub flow', url: 'https://docs.github.com/en/get-started/using-github/github-flow' },
          { title: 'Pro Git: Working with Remotes', url: 'https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes' }
        ]
      }
    ]
  },
  {
    id: 202,
    title: 'Advanced Debugging',
    level: 'Advanced',
    desc: 'Debugging tools and techniques for harder problems.',
    img: 'debugging_Secrets.webp',
    parts: [
      {
        title: 'Reproduce it, then shrink it',
        minutes: 6,
        blocks: [
          { p: 'You cannot fix a bug you cannot trigger. Before touching any code, write down the exact steps, the input, and the environment (browser, operating system, versions), plus what you expected and what actually happened. If the bug only appears sometimes, note every condition you can think of.' },
          { h: 'Make a minimal reproducible example' },
          { p: 'Copy the project and start removing things: pages, functions, data, styles. After each removal, check whether the bug is still there. When removing something makes the bug disappear, that piece is involved. Keep going until nothing else can be removed.' },
          { ul: [
            '<strong>Minimal:</strong> as little code as possible that still shows the problem.',
            '<strong>Complete:</strong> everything needed to run it is included.',
            '<strong>Reproducible:</strong> you have tested that it really shows the problem.'
          ] },
          { p: 'This is the same format Stack Overflow asks for in questions, and very often you find the cause yourself while making it.' },
          { note: 'Change one thing at a time and keep short notes of what you tried. Two changes at once means you will not know which one mattered.' }
        ],
        tryIt: 'Take a bug from one of your projects and cut it down to a file of 30 lines or fewer that still fails.',
        sources: [
          { title: 'Stack Overflow: How to create a Minimal, Reproducible Example', url: 'https://stackoverflow.com/help/minimal-reproducible-example' },
          { title: 'Chrome DevTools: Debug JavaScript', url: 'https://developer.chrome.com/docs/devtools/javascript' }
        ]
      },
      {
        title: 'Breakpoints instead of guesswork',
        minutes: 8,
        blocks: [
          { p: '<code>console.log</code> works, but you have to guess what to print and reload each time. A <strong>breakpoint</strong> pauses the code on a line so you can see the value of every variable at that moment, including ones you did not think to log.' },
          { h: 'Setting one in Chrome' },
          { ol: [
            'Open DevTools (F12) and go to the <strong>Sources</strong> panel.',
            'Open your file and click a line number. A blue marker appears.',
            'Trigger the code. Execution stops before that line runs.',
            'Check the <strong>Scope</strong> pane for variable values and the <strong>Call Stack</strong> for how you got there.'
          ] },
          { h: 'Other breakpoint types worth knowing' },
          { ul: [
            '<strong>Conditional:</strong> right-click a line number and pause only when an expression is true, such as <code>item.qty &gt; 100</code>.',
            '<strong>Logpoint:</strong> logs a message without editing your code.',
            '<strong>Event listener:</strong> pause on any click, key press or other event when you do not know which code handles it.',
            '<strong>Exceptions:</strong> pause the moment an error is thrown.'
          ] },
          { p: 'You can also pause from inside your code with the <code>debugger</code> statement. It only has an effect while DevTools is open.' },
          { code: 'function total(items) {\n  let sum = 0;\n  for (const item of items) {\n    debugger; // pauses here while DevTools is open\n    sum += item.price * item.qty;\n  }\n  return sum;\n}' },
          { p: 'Once paused, use <strong>Step over</strong> to run the next line, <strong>Step into</strong> to go inside a function call, and <strong>Step out</strong> to finish the current function.' }
        ],
        tryIt: 'Add a conditional breakpoint to a loop in one of your scripts so it only pauses on the iteration where the value goes wrong.',
        sources: [
          { title: 'Chrome DevTools: Pause your code with breakpoints', url: 'https://developer.chrome.com/docs/devtools/javascript/breakpoints' },
          { title: 'Chrome DevTools: JavaScript debugging reference', url: 'https://developer.chrome.com/docs/devtools/javascript/reference' }
        ]
      },
      {
        title: 'Read the error before you fix it',
        minutes: 6,
        blocks: [
          { p: 'Error messages are more useful than they look. A stack trace has two parts: the first line names the error type and message, and the lines under it list the function calls that led there, most recent first.' },
          { code: 'Uncaught TypeError: Cannot read properties of undefined (reading \'name\')\n    at greet (app.js:12:24)\n    at handleClick (app.js:30:3)' },
          { p: 'Read it like this: on line 12 of app.js, inside <code>greet</code>, something was <code>undefined</code> and the code tried to read <code>.name</code> from it. <code>greet</code> was called from <code>handleClick</code> on line 30. Start at the first line that points to your own code and skip lines inside libraries.' },
          { h: 'Common JavaScript errors' },
          { ul: [
            '<code>TypeError: ... of undefined</code>: a value you expected was missing one step earlier. Check where it came from.',
            '<code>ReferenceError: x is not defined</code>: a typo, or the variable is out of scope.',
            '<code>SyntaxError</code>: the file could not be parsed. Look at the line given and the one before it.'
          ] },
          { h: 'Logging that helps' },
          { ul: [
            'Log values with labels: <code>console.log({ user, items })</code> prints names and values together.',
            '<code>console.table(rows)</code> shows arrays of objects as a table.',
            '<code>console.error</code> stands out and includes a stack trace in most browsers.',
            'Remove temporary logs before committing.'
          ] }
        ],
        tryIt: 'Open the Console on a page you built, cause an error on purpose, and follow the stack trace back to the line that caused it.',
        sources: [
          { title: 'MDN: console', url: 'https://developer.mozilla.org/en-US/docs/Web/API/console' },
          { title: 'MDN: Error.prototype.stack', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/stack' },
          { title: 'MDN: JavaScript error reference', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors' }
        ]
      },
      {
        title: 'Find the commit that broke it with git bisect',
        minutes: 7,
        blocks: [
          { p: 'When something worked last month and is broken now, <code>git bisect</code> finds the exact commit that introduced the bug. It does a binary search through history: each answer you give cuts the remaining commits in half, so even 1,000 commits need only about 10 checks.' },
          { code: 'git bisect start\ngit bisect bad              # the current commit is broken\ngit bisect good v1.2        # this older tag or commit worked\n# Git checks out a commit in the middle. Test it, then say:\ngit bisect good             # or: git bisect bad\n# repeat until Git prints "... is the first bad commit"\ngit bisect reset            # go back to where you started' },
          { h: 'Let a script do the testing' },
          { p: 'If you can check the bug with a command, <code>git bisect run</code> does the whole search for you. The script must exit with 0 when the commit is good, with 1 to 127 (except 125) when it is bad, and with 125 when that commit cannot be tested.' },
          { code: 'git bisect start HEAD v1.2\ngit bisect run npm test\ngit bisect reset' },
          { note: 'Bisect works best when each commit is small and builds on its own. One more reason to commit often.' }
        ],
        tryIt: 'In a practice repo, make ten commits, break something in commit six, and use git bisect to find it.',
        sources: [
          { title: 'Git documentation: git-bisect', url: 'https://git-scm.com/docs/git-bisect' },
          { title: 'Pro Git: Debugging with Git', url: 'https://git-scm.com/book/en/v2/Git-Tools-Debugging-with-Git' }
        ]
      }
    ]
  },
  {
    id: 203,
    title: 'Cloud Deployment',
    level: 'Intermediate',
    desc: 'Deploy applications to AWS, Azure, and Google Cloud.',
    img: 'cloud_tools.webp',
    parts: [
      {
        title: 'What deploying actually means',
        minutes: 6,
        blocks: [
          { p: 'Deploying means putting your project on a computer that is always on and reachable from the internet. What that computer needs depends on what you built.' },
          { ul: [
            '<strong>Static site:</strong> only HTML, CSS, JavaScript and images, like the version of this toolkit you are reading. Any file host can serve it.',
            '<strong>Server app:</strong> code that runs on each request (PHP, Node.js, Python) and usually a database. It needs a machine or platform that can run that code.'
          ] },
          { h: 'Service models' },
          { p: 'The US National Institute of Standards and Technology (NIST) defines three cloud service models, which most providers still follow:' },
          { ul: [
            '<strong>IaaS (Infrastructure as a Service):</strong> you rent virtual machines and manage the operating system and everything above it.',
            '<strong>PaaS (Platform as a Service):</strong> you hand over your code and the platform runs it, scales it and patches the servers.',
            '<strong>SaaS (Software as a Service):</strong> finished software you use, such as email or GitHub itself.'
          ] },
          { p: '<strong>Serverless functions</strong> sit near PaaS: you upload small functions and the provider runs them only when a request arrives.' },
          { note: 'Pick the option where you manage the least that still fits your app. A student portfolio does not need a virtual machine.' }
        ],
        tryIt: 'List the parts of one of your projects (files, server code, database) and decide whether it is a static site or a server app.',
        sources: [
          { title: 'NIST SP 800-145: The NIST Definition of Cloud Computing', url: 'https://csrc.nist.gov/pubs/sp/800/145/final' },
          { title: 'GitHub Pages documentation', url: 'https://docs.github.com/en/pages' }
        ]
      },
      {
        title: 'Deploy a static site with GitHub Pages',
        minutes: 8,
        blocks: [
          { p: 'GitHub Pages hosts static sites straight from a repository, and it is how this toolkit is published. You can set it up in two ways.' },
          { h: 'Option 1: deploy from a branch' },
          { ol: [
            'Push your site to a GitHub repository.',
            'Go to <strong>Settings</strong>, then <strong>Pages</strong>.',
            'Under "Build and deployment", choose <strong>Deploy from a branch</strong>.',
            'Pick the branch and either the root folder or <code>/docs</code>, then save.'
          ] },
          { h: 'Option 2: a GitHub Actions workflow' },
          { p: 'A workflow gives you control over what gets published. This is a cut-down version of the one this site uses:' },
          { code: 'name: Deploy to Pages\non:\n  push:\n    branches: ["main"]\npermissions:\n  contents: read\n  pages: write\n  id-token: write\njobs:\n  deploy:\n    runs-on: ubuntu-latest\n    environment:\n      name: github-pages\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/configure-pages@v5\n      - uses: actions/upload-pages-artifact@v3\n        with:\n          path: "."\n      - uses: actions/deploy-pages@v4' },
          { note: 'With <code>path: "."</code> every file in the repository becomes public, including config files. Keep passwords and keys out of the repository, or publish only a build folder.' },
          { p: 'GitHub Pages cannot run PHP or connect to a database. For that you need one of the platforms in part 4.' }
        ],
        tryIt: 'Publish a one-page site from a new repository with GitHub Pages and open it at your github.io address.',
        sources: [
          { title: 'GitHub Docs: Configuring a publishing source for your GitHub Pages site', url: 'https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site' },
          { title: 'GitHub Docs: Using custom workflows with GitHub Pages', url: 'https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages' }
        ]
      },
      {
        title: 'Configuration and secrets',
        minutes: 6,
        blocks: [
          { p: 'Database passwords, API keys and server addresses change between your laptop and the live site, and they must never appear in your code. The Twelve-Factor App guidelines suggest a simple test: could you make the repository public right now without leaking any credentials?' },
          { h: 'Use environment variables' },
          { p: 'Read settings from the environment instead of writing them into files:' },
          { code: '<?php\n$db = new PDO(\n    "mysql:host=" . getenv("DB_HOST") . ";dbname=" . getenv("DB_NAME"),\n    getenv("DB_USER"),\n    getenv("DB_PASS")\n);' },
          { p: 'On your own machine, keep the values in a <code>.env</code> file and add <code>.env</code> to <code>.gitignore</code>. On the server, set them in the hosting dashboard.' },
          { h: 'Secrets in GitHub Actions' },
          { p: 'Store values under <strong>Settings, Secrets and variables, Actions</strong>. A workflow reads them by name, and GitHub hides them in logs:' },
          { code: 'env:\n  DB_PASS: ${{ secrets.DB_PASS }}' },
          { note: 'If a password was ever committed, change the password. Deleting it from the latest commit is not enough, because it is still in the history and in every copy of the repository.' }
        ],
        tryIt: 'Find every hard-coded password or key in one of your projects and move it to an environment variable.',
        sources: [
          { title: 'The Twelve-Factor App: Config', url: 'https://12factor.net/config' },
          { title: 'GitHub Docs: Using secrets in GitHub Actions', url: 'https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets' }
        ]
      },
      {
        title: 'Choosing a platform without a surprise bill',
        minutes: 7,
        blocks: [
          { p: 'AWS, Microsoft Azure and Google Cloud offer the same basic building blocks under different names:' },
          { ul: [
            '<strong>Virtual machines:</strong> Amazon EC2, Azure Virtual Machines, Google Compute Engine.',
            '<strong>Managed app hosting:</strong> AWS Elastic Beanstalk, Azure App Service, Google App Engine and Cloud Run.',
            '<strong>Managed databases:</strong> Amazon RDS, Azure SQL Database, Google Cloud SQL.',
            '<strong>File storage:</strong> Amazon S3, Azure Blob Storage, Google Cloud Storage.'
          ] },
          { p: 'All three have free tiers and student programs, but the terms change often, so read the current pages before you sign up rather than trusting an old tutorial.' },
          { h: 'Protect yourself first' },
          { ol: [
            'Create a <strong>budget with an email alert</strong> before you create anything else.',
            'Pick a region close to your users.',
            'Stop or delete test resources when you finish. A forgotten virtual machine keeps charging.',
            'Turn on two-factor sign-in for the account.'
          ] },
          { note: 'A budget alert tells you when spending passes a limit. It does not stop the spending by itself, so check the email when it arrives.' }
        ],
        tryIt: 'Open the billing section of one cloud provider and set a budget alert at a small amount before deploying anything.',
        sources: [
          { title: 'AWS: Managing your costs with AWS Budgets', url: 'https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html' },
          { title: 'Google Cloud: Create, edit, or delete budgets and budget alerts', url: 'https://cloud.google.com/billing/docs/how-to/budgets' },
          { title: 'Microsoft Learn: Create and manage budgets', url: 'https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets' }
        ]
      }
    ]
  },
  {
    id: 204,
    title: 'Team Collaboration',
    level: 'Beginner',
    desc: 'Communication and agile ways of working in a team.',
    img: 'soft_skills.webp',
    parts: [
      {
        title: 'Agile and Scrum in plain terms',
        minutes: 7,
        blocks: [
          { p: 'The Agile Manifesto (2001) is a short statement of values for building software. It puts people and conversations, working software, collaboration with the customer, and responding to change ahead of heavy process, documents, contracts and fixed plans. The items on the right still matter, just less.' },
          { p: '<strong>Scrum</strong> is the most common framework built on those ideas. The Scrum Guide defines it in three parts.' },
          { h: 'Roles' },
          { ul: [
            '<strong>Product Owner:</strong> decides what is most valuable to build next and keeps the Product Backlog in order.',
            '<strong>Scrum Master:</strong> helps the team follow Scrum and removes obstacles.',
            '<strong>Developers:</strong> everyone who builds the product, including designers and testers.'
          ] },
          { h: 'Events' },
          { ul: [
            '<strong>Sprint:</strong> a fixed period of one month or less in which the team finishes a usable piece of work.',
            '<strong>Sprint Planning:</strong> choose what to do this Sprint and how.',
            '<strong>Daily Scrum:</strong> a 15-minute check on progress toward the Sprint goal.',
            '<strong>Sprint Review:</strong> show the result and get feedback.',
            '<strong>Sprint Retrospective:</strong> agree on how to work better next time.'
          ] },
          { note: 'For a student project, one- or two-week sprints and a short daily message in your group chat already give you most of the benefit.' }
        ],
        tryIt: 'For your next group project, write a backlog of tasks, pick a one-week sprint, and hold a 15-minute retrospective at the end.',
        sources: [
          { title: 'Manifesto for Agile Software Development', url: 'https://agilemanifesto.org/' },
          { title: 'The Scrum Guide', url: 'https://scrumguides.org/scrum-guide.html' }
        ]
      },
      {
        title: 'Issues and bug reports people can act on',
        minutes: 5,
        blocks: [
          { p: 'An issue is a written task: a bug, a feature, or a question. A good one lets a teammate start work without asking you anything.' },
          { h: 'What to include in a bug report' },
          { ol: [
            'A title that names the problem: "Login button does nothing on mobile Safari", not "Bug".',
            'Steps to reproduce, numbered.',
            'What you expected and what happened instead.',
            'Environment: device, browser, version.',
            'The exact error text or a screenshot.'
          ] },
          { code: '### Steps\n1. Open /login.html on an iPhone\n2. Enter a valid email and password\n3. Tap "Sign in"\n\n### Expected\nThe dashboard opens.\n\n### Actual\nNothing happens. Console shows:\nTypeError: Cannot read properties of null (reading \'value\')\n\n### Environment\niOS 18, Safari' },
          { p: 'Keep one problem per issue so it can be assigned, discussed and closed on its own. Use labels (bug, feature, docs) and assignees so everyone can see who is doing what.' },
          { note: 'GitHub can turn this format into a template that every new issue starts from.' }
        ],
        tryIt: 'Rewrite one vague issue or group-chat complaint from a past project in the format above.',
        sources: [
          { title: 'GitHub Docs: Issues', url: 'https://docs.github.com/en/issues' },
          { title: 'Stack Overflow: How to create a Minimal, Reproducible Example', url: 'https://stackoverflow.com/help/minimal-reproducible-example' }
        ]
      },
      {
        title: 'Code review: giving and receiving',
        minutes: 7,
        blocks: [
          { p: 'Code review means someone other than the author reads a change before it is merged. Google\'s published guidelines say the goal is for the codebase to get better over time, not for every change to be perfect.' },
          { h: 'What to look at, in order' },
          { ol: [
            '<strong>Design:</strong> does this change belong here and fit the rest of the system?',
            '<strong>Behavior:</strong> does it do what the author intended, including edge cases?',
            '<strong>Complexity:</strong> could it be simpler? Watch for code built for problems that do not exist yet.',
            '<strong>Tests:</strong> are there tests, and would they fail if the code broke?',
            '<strong>Names and comments:</strong> can you understand it without asking?'
          ] },
          { h: 'Writing comments' },
          { ul: [
            'Comment on the code, not the person: "This loop runs twice" instead of "You wrote this wrong".',
            'Explain why, so the author learns something.',
            'Mark small optional points as "Nit:" so they are not mistaken for blockers.',
            'Say what is good, too.'
          ] },
          { h: 'When your code is reviewed' },
          { ul: [
            'Keep pull requests small. A 100-line change gets a careful review, a 2,000-line one gets skimmed.',
            'Describe what changed and why in the PR description.',
            'Reply to every comment, even with just "Done".'
          ] }
        ],
        tryIt: 'Review a classmate\'s pull request using the five points above, and include at least one positive comment.',
        sources: [
          { title: 'Google Engineering Practices: Code Review', url: 'https://google.github.io/eng-practices/review/' },
          { title: 'Google Engineering Practices: What to look for in a code review', url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html' }
        ]
      },
      {
        title: 'Asking for help and giving updates',
        minutes: 5,
        blocks: [
          { p: 'Good questions get faster answers. Before asking, search for the error message and try for a set amount of time, such as 30 minutes. Then ask with everything the other person needs:' },
          { ol: [
            'What you are trying to do.',
            'What you tried and what happened.',
            'The exact error message, as text rather than a photo of your screen.',
            'A small piece of code that shows the problem.'
          ] },
          { h: 'Short written updates' },
          { p: 'When the team is not in the same room, a three-line update keeps everyone in sync without a meeting:' },
          { code: 'Done: login form validation\nNext: connect form to the database\nBlocked: need the database password from Ace' },
          { ul: [
            'Say you are blocked as soon as you are, not at the deadline.',
            'Write decisions down where the whole team can find them, such as the issue or a shared doc.',
            'Answer in the thread, not in private messages, so others can learn from it.'
          ] }
        ],
        tryIt: 'Post a done, next, blocked update in your project group chat every day for one week.',
        sources: [
          { title: 'Stack Overflow: How do I ask a good question?', url: 'https://stackoverflow.com/help/how-to-ask' },
          { title: 'The Scrum Guide: Daily Scrum', url: 'https://scrumguides.org/scrum-guide.html' }
        ]
      }
    ]
  },
  {
    id: 205,
    title: 'Database Design',
    level: 'Intermediate',
    desc: 'SQL, NoSQL and making queries faster.',
    img: 'cloud_tools.webp',
    parts: [
      {
        title: 'Tables, keys and relationships',
        minutes: 7,
        blocks: [
          { p: 'A relational database stores data in <strong>tables</strong>. Each row is one record and each column is one field with a fixed type, such as a number, text or date.' },
          { ul: [
            '<strong>Primary key:</strong> a column (or set of columns) that identifies each row uniquely, such as <code>id</code>.',
            '<strong>Foreign key:</strong> a column that points to the primary key of another table. The database refuses rows that point to something that does not exist.'
          ] },
          { h: 'Relationships' },
          { ul: [
            '<strong>One-to-many:</strong> one user has many progress records. The "many" side stores the foreign key.',
            '<strong>Many-to-many:</strong> students and courses. Use a third table, such as <code>enrollments</code>, holding one foreign key to each.'
          ] },
          { p: 'Here is a schema for tracking lesson progress, similar to the one behind the PHP version of this site:' },
          { code: 'CREATE TABLE users (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  full_name VARCHAR(100) NOT NULL,\n  email VARCHAR(255) NOT NULL UNIQUE\n);\n\nCREATE TABLE user_progress (\n  user_id INT NOT NULL,\n  subject_id INT NOT NULL,\n  part_id INT NOT NULL,\n  done_at DATETIME NOT NULL,\n  PRIMARY KEY (user_id, subject_id, part_id),\n  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE\n);' },
          { note: 'The three-column primary key makes it impossible to save the same part twice for one user, so progress can never go past 100%.' }
        ],
        tryIt: 'Sketch the tables for a library app with books, members and loans. Mark each primary and foreign key.',
        sources: [
          { title: 'PostgreSQL tutorial: Foreign Keys', url: 'https://www.postgresql.org/docs/current/tutorial-fk.html' },
          { title: 'MySQL Reference Manual: FOREIGN KEY Constraints', url: 'https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html' }
        ]
      },
      {
        title: 'Normalization: store each fact once',
        minutes: 8,
        blocks: [
          { p: 'Normalization is a set of rules, called normal forms, for organizing tables so each fact is stored in one place. If a teacher\'s office number appears in 200 rows and you update only 199, your data now disagrees with itself.' },
          { h: 'Starting point' },
          { code: 'student | advisor | advisor_room | class1 | class2 | class3\n1022    | Reyes   | 412          | IT101  | IT143  | IT159' },
          { h: 'First normal form (1NF)' },
          { p: 'No repeating groups: each cell holds one value and there are no <code>class1</code>, <code>class2</code>, <code>class3</code> columns. Put classes in their own table with one row per student per class.' },
          { h: 'Second normal form (2NF)' },
          { p: 'Every column must depend on the whole primary key. In a <code>registrations(student, class, advisor)</code> table keyed on student and class, the advisor depends only on the student, so it moves to a <code>students</code> table.' },
          { h: 'Third normal form (3NF)' },
          { p: 'Columns must not depend on other non-key columns. <code>advisor_room</code> depends on the advisor, not the student, so it moves to an <code>advisors</code> table.' },
          { code: 'students(student_id, name, advisor_id)\nadvisors(advisor_id, name, room)\nregistrations(student_id, class_id)\nclasses(class_id, title)' },
          { note: 'Third normal form is enough for most applications. Teams sometimes copy data back on purpose for speed (denormalizing), but do it as a deliberate choice.' }
        ],
        tryIt: 'Take a spreadsheet you use, such as a class list or expense sheet, and split it into tables in third normal form.',
        sources: [
          { title: 'Microsoft Learn: Description of the database normalization basics', url: 'https://learn.microsoft.com/en-us/office/troubleshoot/access/database-normalization-description' },
          { title: 'Microsoft Learn: Describe normalization', url: 'https://learn.microsoft.com/en-us/training/modules/explore-performance-based-design/2-describe-normalization' }
        ]
      },
      {
        title: 'Querying: SELECT, JOIN and indexes',
        minutes: 8,
        blocks: [
          { p: 'Most reads follow the same shape: pick columns, from a table, filter, sort, and limit.' },
          { code: 'SELECT full_name, email\nFROM users\nWHERE email LIKE \'%@school.edu\'\nORDER BY full_name\nLIMIT 20;' },
          { h: 'JOIN combines tables' },
          { p: 'A join matches rows from two tables, usually on a foreign key. This counts finished parts per user:' },
          { code: 'SELECT u.full_name, COUNT(p.part_id) AS parts_done\nFROM users u\nLEFT JOIN user_progress p ON p.user_id = u.id\nGROUP BY u.id, u.full_name\nORDER BY parts_done DESC;' },
          { p: '<code>LEFT JOIN</code> keeps users with no progress (they show 0). An inner <code>JOIN</code> would drop them.' },
          { h: 'Indexes make lookups fast' },
          { p: 'Without an index, the database reads every row to find matches. An index works like the index of a book. Primary keys and unique columns are indexed automatically. Add indexes on columns you often filter or join on:' },
          { code: 'CREATE INDEX idx_progress_subject ON user_progress (subject_id);\nEXPLAIN SELECT * FROM user_progress WHERE subject_id = 203;' },
          { note: 'Indexes speed up reads but slow down writes a little and take space. Add them for real slow queries, and check with EXPLAIN that they are used.' }
        ],
        tryIt: 'Write a query that lists each subject and how many users finished all four parts of it.',
        sources: [
          { title: 'PostgreSQL tutorial: Joins Between Tables', url: 'https://www.postgresql.org/docs/current/tutorial-join.html' },
          { title: 'Use The Index, Luke: SQL indexing and tuning', url: 'https://use-the-index-luke.com/' },
          { title: 'MySQL Reference Manual: EXPLAIN', url: 'https://dev.mysql.com/doc/refman/8.4/en/explain.html' }
        ]
      },
      {
        title: 'SQL or NoSQL, and keeping queries safe',
        minutes: 8,
        blocks: [
          { h: 'Relational or not' },
          { p: 'NoSQL databases store data in other shapes:' },
          { ul: [
            '<strong>Document:</strong> JSON-like records (MongoDB, Firestore).',
            '<strong>Key-value:</strong> look up a value by its key, very fast (Redis).',
            '<strong>Wide-column:</strong> huge tables spread over many machines (Cassandra).',
            '<strong>Graph:</strong> data about connections, such as friends of friends (Neo4j).'
          ] },
          { p: 'They trade strict structure for flexibility or scale. If your data has clear relationships and you need it to stay consistent (accounts, orders, grades), start with a relational database.' },
          { h: 'SQL injection' },
          { p: 'Never build a query by gluing user input into a string. A user can type SQL into a form field and run it on your database.' },
          { code: '// Dangerous: input becomes part of the SQL\n$sql = "SELECT * FROM users WHERE email = \'" . $_POST["email"] . "\'";\n\n// Safe: a prepared statement sends the value separately\n$stmt = $db->prepare("SELECT * FROM users WHERE email = ?");\n$stmt->execute([$_POST["email"]]);' },
          { ul: [
            'Use prepared statements for every query that includes outside input.',
            'Connect with a database user that has only the permissions the app needs, never <code>root</code>.',
            'Validate input too, but treat that as an extra layer, not a replacement.'
          ] }
        ],
        tryIt: 'Search one of your PHP or Node projects for queries built with string joining and convert them to prepared statements.',
        sources: [
          { title: 'OWASP: SQL Injection Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
          { title: 'PHP Manual: Prepared statements and stored procedures', url: 'https://www.php.net/manual/en/pdo.prepared-statements.php' },
          { title: 'Microsoft Learn: Non-relational data and NoSQL', url: 'https://learn.microsoft.com/en-us/azure/architecture/data-guide/big-data/non-relational-data' }
        ]
      }
    ]
  },
  {
    id: 206,
    title: 'Clean Code Practices',
    level: 'Beginner',
    desc: 'Writing code that is easy to read and change.',
    img: 'debugging_Secrets.webp',
    parts: [
      {
        title: 'Names that explain themselves',
        minutes: 5,
        blocks: [
          { p: 'You read code far more often than you write it, and names do most of the explaining. A good name says what a value holds or what a function does, so the reader does not need a comment.' },
          { code: '// Hard to follow\nfunction calc(d, t) {\n  return d.filter(x => x.s === 1).length / t * 100;\n}\n\n// Clear\nfunction percentComplete(parts, totalParts) {\n  const doneCount = parts.filter(part => part.isDone).length;\n  return (doneCount / totalParts) * 100;\n}' },
          { ul: [
            'Functions are actions, so use verbs: <code>saveProgress</code>, <code>formatDate</code>.',
            'Booleans read as yes or no questions: <code>isDone</code>, <code>hasAccount</code>.',
            'Avoid abbreviations unless everyone knows them, such as <code>id</code> or <code>url</code>.',
            'Use one word per idea. Do not call the same thing <code>user</code>, <code>member</code> and <code>account</code> in different files.',
            'Replace magic numbers with named constants: <code>PARTS_PER_TOPIC = 4</code>.'
          ] },
          { p: 'Follow your language\'s conventions: camelCase for JavaScript variables, snake_case for Python, and so on. The official style guides list them.' }
        ],
        tryIt: 'Pick one file you wrote last term and rename three variables or functions so a classmate could understand them without asking.',
        sources: [
          { title: 'Google JavaScript Style Guide: Naming', url: 'https://google.github.io/styleguide/jsguide.html#naming' },
          { title: 'PEP 8: Naming Conventions', url: 'https://peps.python.org/pep-0008/#naming-conventions' }
        ]
      },
      {
        title: 'Small functions that do one thing',
        minutes: 6,
        blocks: [
          { p: 'If you need the word "and" to describe what a function does, it probably does too much. Long functions are hard to test and hard to change without breaking something.' },
          { code: '// Before: validates, saves and redirects in one place\nfunction handleSignup(form) {\n  if (!form.email.includes("@")) { showError("Bad email"); return; }\n  if (form.password.length < 8) { showError("Too short"); return; }\n  localStorage.setItem("user", JSON.stringify(form));\n  location.href = "dashboard.html";\n}\n\n// After: each piece has one job and a name\nfunction handleSignup(form) {\n  const error = validateSignup(form);\n  if (error) return showError(error);\n  saveUser(form);\n  goToDashboard();\n}' },
          { h: 'Habits that keep functions small' },
          { ul: [
            '<strong>Return early</strong> for error cases instead of nesting <code>if</code> blocks several levels deep.',
            '<strong>Extract a function</strong> when a block of code needs a comment to explain it. The function name becomes the comment.',
            '<strong>Do not repeat yourself</strong>, but wait until you see the same code three times before making a shared helper. Guessing the abstraction too early is worse than a little repetition.'
          ] },
          { note: 'Code reviewers at Google watch for over-engineering: code made more general than the problem needs today.' }
        ],
        tryIt: 'Find your longest function and split it into two or three smaller ones with clear names.',
        sources: [
          { title: 'Refactoring catalog: Extract Function', url: 'https://refactoring.com/catalog/extractFunction.html' },
          { title: 'Google Engineering Practices: Complexity', url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html' }
        ]
      },
      {
        title: 'Formatting, linting and comments',
        minutes: 6,
        blocks: [
          { p: 'Arguing about tabs, quotes and line length wastes review time. Let tools decide:' },
          { ul: [
            '<strong>Formatter</strong> (for example Prettier): rewrites your files into one consistent style every time you save.',
            '<strong>Linter</strong> (for example ESLint): finds likely bugs such as unused variables or using a variable before it is defined.'
          ] },
          { code: 'npm install --save-dev prettier eslint\nnpx prettier --write .\nnpx eslint .' },
          { h: 'Comments explain why' },
          { p: 'The code already says what it does. A comment is worth writing when it explains a reason the reader could not guess.' },
          { code: '// Bad: repeats the code\n// add one to count\ncount++;\n\n// Good: explains a decision\n// The API counts from 1, our array counts from 0\nconst page = index + 1;' },
          { ul: [
            'Delete commented-out code. Git keeps the old version if you need it.',
            'Put a name or issue number on every TODO: <code>// TODO(#42): handle expired sessions</code>.'
          ] }
        ],
        tryIt: 'Add Prettier and ESLint to one project, run both, and fix every warning ESLint reports.',
        sources: [
          { title: 'Prettier documentation', url: 'https://prettier.io/docs/' },
          { title: 'ESLint: Getting Started', url: 'https://eslint.org/docs/latest/use/getting-started' }
        ]
      },
      {
        title: 'Refactor safely with tests',
        minutes: 7,
        blocks: [
          { p: 'Refactoring means changing the structure of code without changing what it does. The safe way to do it is in small steps, running the tests after each one, so if something breaks you know exactly which step did it.' },
          { h: 'Pin the current behavior first' },
          { p: 'Before you touch old code, write a test that records what it does now. Node.js has a test runner built in, so no extra library is needed:' },
          { code: '// progress.test.js\nimport { test } from "node:test";\nimport assert from "node:assert/strict";\nimport { percentComplete } from "./progress.js";\n\ntest("half the parts done is 50%", () => {\n  const parts = [{ isDone: true }, { isDone: true }, { isDone: false }, { isDone: false }];\n  assert.equal(percentComplete(parts, 4), 50);\n});\n\n// run with:  node --test' },
          { h: 'The loop' },
          { ol: [
            'Run the tests. They pass.',
            'Make one small change, such as renaming a variable or extracting a function.',
            'Run the tests again. If they fail, undo and take a smaller step.',
            'Commit, then repeat.'
          ] },
          { note: 'Never refactor and add a feature in the same commit. If a test fails, you will not know which change caused it.' }
        ],
        tryIt: 'Write two tests for an existing function, then refactor it in at least three separate commits with the tests passing each time.',
        sources: [
          { title: 'Refactoring.com', url: 'https://refactoring.com/' },
          { title: 'Node.js documentation: Test runner', url: 'https://nodejs.org/api/test.html' }
        ]
      }
    ]
  },
  {
    id: 207,
    title: 'Command Line Mastery',
    level: 'Intermediate',
    desc: 'Using the terminal and writing shell scripts.',
    img: 'productivity_hacks.webp',
    parts: [
      {
        title: 'Finding your way around',
        minutes: 6,
        blocks: [
          { p: 'The command line (also called the shell or terminal) lets you control your computer by typing commands. It is faster than clicking for many tasks, and servers often have no graphical interface at all. On Windows, use Git Bash or WSL to follow these lessons.' },
          { code: 'pwd          # print the folder you are in\nls           # list files\nls -la       # long format, including hidden files\ncd projects  # go into a folder\ncd ..        # go up one level\ncd ~         # go to your home folder\ncd -         # go back to the previous folder' },
          { h: 'Paths' },
          { ul: [
            '<strong>Absolute</strong> paths start from the root: <code>/home/ana/projects/site</code>.',
            '<strong>Relative</strong> paths start from where you are: <code>projects/site</code> or <code>../images</code>.'
          ] },
          { h: 'Shortcuts that save time' },
          { ul: [
            '<strong>Tab</strong> completes file and folder names. Press it twice to see the options.',
            '<strong>Up arrow</strong> brings back earlier commands.',
            '<strong>Ctrl+C</strong> stops the command that is running.',
            '<code>man ls</code> or <code>ls --help</code> shows the manual for a command.'
          ] }
        ],
        tryIt: 'Without using a file manager, go to your Documents folder, list everything in it with sizes, and come back home.',
        sources: [
          { title: 'Ubuntu: The Linux command line for beginners', url: 'https://ubuntu.com/tutorials/command-line-for-beginners' },
          { title: 'MIT Missing Semester: The Shell', url: 'https://missing.csail.mit.edu/2020/course-shell/' }
        ]
      },
      {
        title: 'Working with files',
        minutes: 6,
        blocks: [
          { code: 'mkdir -p site/css      # make folders, including parents\ntouch site/index.html  # create an empty file\ncp notes.txt backup.txt\ncp -r site site-copy   # copy a folder\nmv old.txt new.txt     # rename (or move)\nrm unwanted.txt        # delete a file\nrm -r old-folder       # delete a folder and its contents' },
          { note: '<code>rm</code> does not use a recycle bin. Deleted files are gone. Add <code>-i</code> to be asked before each file while you are learning.' },
          { h: 'Reading files' },
          { code: 'cat short.txt        # print the whole file\nless long.log        # scroll through, q to quit\nhead -n 20 data.csv  # first 20 lines\ntail -f server.log   # follow new lines as they are written' },
          { h: 'Wildcards' },
          { ul: [
            '<code>*</code> matches any characters: <code>*.html</code> is every HTML file in the folder.',
            '<code>?</code> matches one character: <code>photo?.jpg</code> matches photo1.jpg but not photo10.jpg.'
          ] },
          { p: 'Before running <code>rm</code> with a wildcard, run <code>ls</code> with the same pattern to see exactly which files it matches.' }
        ],
        tryIt: 'Create a practice folder with five text files, rename two of them, copy the folder, then delete the copy.',
        sources: [
          { title: 'GNU Coreutils manual', url: 'https://www.gnu.org/software/coreutils/manual/coreutils.html' },
          { title: 'Ubuntu: The Linux command line for beginners', url: 'https://ubuntu.com/tutorials/command-line-for-beginners' }
        ]
      },
      {
        title: 'Pipes, redirection and grep',
        minutes: 8,
        blocks: [
          { p: 'Every command reads input and writes two streams: normal output and errors. You can send those streams to files or into other commands.' },
          { code: 'ls > files.txt          # write output to a file (replaces it)\nls >> files.txt         # add to the end of the file\nnpm test 2> errors.txt  # save only the error messages\nsort < names.txt        # read input from a file' },
          { h: 'Pipes' },
          { p: 'The <code>|</code> symbol sends one command\'s output into the next command. Small tools chained together answer surprisingly specific questions:' },
          { code: 'ls *.php | wc -l                       # how many PHP files?\nhistory | grep git                      # git commands you ran earlier\ncut -d\' \' -f1 access.log | sort | uniq -c | sort -rn | head\n# the 10 IP addresses with the most requests' },
          { h: 'Searching with grep' },
          { code: 'grep "TODO" app.js                     # lines containing TODO\ngrep -rn "TODO" --include="*.js" .     # every JS file, with line numbers\ngrep -i "error" server.log             # ignore upper and lower case' }
        ],
        tryIt: 'In one of your projects, count how many times each file uses console.log, sorted from most to least.',
        sources: [
          { title: 'GNU Bash manual: Redirections', url: 'https://www.gnu.org/software/bash/manual/html_node/Redirections.html' },
          { title: 'GNU grep manual', url: 'https://www.gnu.org/software/grep/manual/grep.html' },
          { title: 'MIT Missing Semester: Data Wrangling', url: 'https://missing.csail.mit.edu/2020/data-wrangling/' }
        ]
      },
      {
        title: 'Your first shell script',
        minutes: 8,
        blocks: [
          { p: 'A shell script is a text file of commands you would otherwise type by hand. This one makes a dated backup of any folder you give it:' },
          { code: '#!/usr/bin/env bash\nset -euo pipefail\n\nif [ "$#" -ne 1 ]; then\n  echo "Usage: ./backup.sh FOLDER"\n  exit 1\nfi\n\nsource_dir="$1"\nstamp=$(date +%Y-%m-%d_%H%M)\narchive="backup_$stamp.tar.gz"\n\ntar -czf "$archive" "$source_dir"\necho "Saved $archive"' },
          { h: 'What each part does' },
          { ul: [
            '<code>#!/usr/bin/env bash</code> tells the system to run the file with Bash.',
            '<code>set -euo pipefail</code> stops the script at the first error instead of carrying on.',
            '<code>$#</code> is the number of arguments and <code>$1</code> is the first one.',
            'No spaces around <code>=</code> when setting a variable.',
            'Wrap variables in double quotes, <code>"$archive"</code>, so names with spaces still work.'
          ] },
          { code: 'chmod +x backup.sh     # allow it to run\n./backup.sh site' },
          { note: 'Paste your script into ShellCheck (shellcheck.net) and it will point out common mistakes, such as missing quotes.' }
        ],
        tryIt: 'Write a script that takes a folder name, creates it with css, js and images subfolders, and adds an empty index.html.',
        sources: [
          { title: 'MIT Missing Semester: Shell Tools and Scripting', url: 'https://missing.csail.mit.edu/2020/shell-tools/' },
          { title: 'GNU Bash Reference Manual', url: 'https://www.gnu.org/software/bash/manual/bash.html' },
          { title: 'ShellCheck', url: 'https://www.shellcheck.net/' }
        ]
      }
    ]
  },
  {
    id: 208,
    title: 'Documentation Best Practices',
    level: 'Beginner',
    desc: 'Writing technical documentation people can follow.',
    img: 'github_mastery.webp',
    parts: [
      {
        title: 'A README people actually read',
        minutes: 5,
        blocks: [
          { p: 'GitHub shows the README at the top of a repository, so it is the first thing visitors see. It should answer three questions quickly: what is this, how do I run it, and how do I use it.' },
          { code: '# Underground IT Toolkit\n\nPractical IT lessons for students, with progress tracking.\n\n![Screenshot](docs/screenshot.png)\n\n## Run it locally\n\n    git clone https://github.com/OWNER/toolkit.git\n    cd toolkit\n    python3 -m http.server 8000\n\nThen open http://localhost:8000\n\n## Contributing\n\nOpen an issue before starting large changes.\n\n## License\n\nMIT' },
          { ul: [
            'Lead with one or two sentences on what the project does and who it is for.',
            'Give setup steps people can copy and paste, and test them on a clean machine.',
            'Add a screenshot for anything with a user interface.',
            'Say how to report bugs and which license applies.'
          ] }
        ],
        tryIt: 'Ask a classmate to set up one of your projects using only its README. Fix every place where they got stuck.',
        sources: [
          { title: 'GitHub Docs: About READMEs', url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes' },
          { title: 'Make a README', url: 'https://www.makeareadme.com/' }
        ]
      },
      {
        title: 'Write for the reader',
        minutes: 6,
        blocks: [
          { p: 'The Diataxis framework sorts documentation into four kinds, each for a different moment. Mixing them is a common reason docs feel confusing.' },
          { ul: [
            '<strong>Tutorial:</strong> a guided lesson for a beginner, such as building your first page.',
            '<strong>How-to guide:</strong> steps to reach a specific goal, such as deploying to GitHub Pages.',
            '<strong>Reference:</strong> exact facts to look up, such as every option of a command.',
            '<strong>Explanation:</strong> background and reasons, such as why we use prepared statements.'
          ] },
          { h: 'Plain writing habits' },
          { ul: [
            'Use short sentences and the active voice: "Run the installer", not "The installer should be run".',
            'Talk to the reader as "you".',
            'Number steps that must happen in order, one action per step.',
            'Show what the reader should see after a step, so they know it worked.',
            'Define a term the first time you use it.'
          ] },
          { note: 'Google\'s developer documentation style guide is free to read and covers most questions about wording and formatting.' }
        ],
        tryIt: 'Take a page of your notes and label each section as tutorial, how-to, reference or explanation. Split any section that mixes two.',
        sources: [
          { title: 'Diataxis: a systematic approach to technical documentation', url: 'https://diataxis.fr/' },
          { title: 'Google developer documentation style guide', url: 'https://developers.google.com/style' }
        ]
      },
      {
        title: 'Docstrings and code comments',
        minutes: 6,
        blocks: [
          { p: 'Functions that other people call deserve a short description right above or inside them: what the function does, what each parameter means, what it returns, and what errors it can raise. Editors show this text when you hover over the function, and tools can turn it into reference pages.' },
          { h: 'JavaScript with JSDoc' },
          { code: '/**\n * Returns the share of finished parts as a whole number.\n * @param {number} done - Parts marked as done.\n * @param {number} total - Parts in the topic. Must be above 0.\n * @returns {number} A value from 0 to 100.\n */\nfunction percent(done, total) {\n  return Math.round((done / total) * 100);\n}' },
          { h: 'Python docstrings' },
          { code: 'def percent(done, total):\n    """Return the share of finished parts as a whole number.\n\n    Raises ZeroDivisionError if total is 0.\n    """\n    return round(done / total * 100)' },
          { p: 'PEP 257 describes the conventions: a one-line summary first, written as a command, then a blank line and more detail if needed.' }
        ],
        tryIt: 'Add docstrings or JSDoc comments to the three most-used functions in one of your projects.',
        sources: [
          { title: 'PEP 257: Docstring Conventions', url: 'https://peps.python.org/pep-0257/' },
          { title: 'JSDoc: Getting started', url: 'https://jsdoc.app/' }
        ]
      },
      {
        title: 'Keep docs current: changelogs and versions',
        minutes: 6,
        blocks: [
          { p: 'Out-of-date documentation is worse than none, because people trust it. Keep docs in the same repository as the code and update them in the same pull request that changes the behavior. Reviewers can then check both together.' },
          { h: 'A changelog' },
          { p: 'A changelog lists notable changes for humans, newest first. Keep a Changelog suggests grouping entries under Added, Changed, Deprecated, Removed, Fixed and Security, with an Unreleased section at the top.' },
          { code: '# Changelog\n\n## [Unreleased]\n### Added\n- Progress is saved in the browser on the static site.\n\n## [1.1.0] - 2026-11-23\n### Fixed\n- Progress could go past 100% when a part was saved twice.' },
          { h: 'Version numbers' },
          { p: 'Semantic Versioning uses <code>MAJOR.MINOR.PATCH</code>:' },
          { ul: [
            '<strong>MAJOR</strong> when you make changes that break existing users.',
            '<strong>MINOR</strong> when you add features without breaking anything.',
            '<strong>PATCH</strong> for bug fixes only.'
          ] },
          { note: 'Going from 1.4.2 to 2.0.0 warns everyone to read the changelog before upgrading.' }
        ],
        tryIt: 'Start a CHANGELOG.md for one of your projects and add entries for its last three changes.',
        sources: [
          { title: 'Keep a Changelog', url: 'https://keepachangelog.com/en/1.1.0/' },
          { title: 'Semantic Versioning', url: 'https://semver.org/' }
        ]
      }
    ]
  }
];
