const config = {
    cellW: 80,
    cellH: 70,
    colors: {
        main: 'var(--color-main)',
        base: 'var(--color-base)',
        develop: 'var(--color-dev)',
        feature: 'var(--color-feature)',
        release: 'var(--color-release)',
        fix: 'var(--color-fix)'
    }
};

let stepsData = [];

// Step 0
stepsData.push({
    title: "Welcome",
    description: "Click next to begin the Gitflow model step-by-step.",
    commits: [], paths: [], tags: [], boxes: [], arrows: []
});

function createNextState(prevState, title, description, applyFn) {
    let newState = {
        title,
        description,
        commits: prevState.commits.map(c => ({ ...c })),
        paths: prevState.paths.map(p => ({ ...p })),
        tags: prevState.tags.map(t => ({ ...t })),
        boxes: prevState.boxes ? prevState.boxes.map(b => ({ ...b })) : [],
        arrows: prevState.arrows ? prevState.arrows.map(a => ({ ...a })) : []
    };
    applyFn(newState);
    return newState;
}

const translateDown = (s) => s.commits.forEach(c => c.y += 1);
const translateRight = (s, branches) => s.commits.forEach(c => {
    if (branches.includes(c.branch)) c.x += 1;
});
const addCommit = (s, id, branch, x, y) => {
    const newCommit = { id, branch, x: x + 6, y };
    s.commits.push(newCommit);
    return newCommit;
};
const addPath = (s, fromId, toId, branchColorStr, square = false) => {
    s.paths.push({ id: `path-${fromId}-${toId}`, from: fromId, to: toId, color: config.colors[branchColorStr], square });
};
const addTag = (s, commitId, text) => {
    s.tags.push({ id: `tag-${commitId}-${text}`, commitId, text });
};

// Build State Machine
stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 1: Project Creation",
    `<h3 class="step-subheading">The Fork</h3>
<p>If you are expanding an existing project, the first step is to visit the original project on <a href="https://github.com" target="_blank" style="color:var(--accent);">GitHub</a> and click the <code>Fork</code> button. On the project creation page:</p>
<ul class="step-list">
    <li>Select your organization as owner</li>
    <li>Keep the original repository name</li>
    <li>Check <code>copy main branch only</code></li>
    <li>Click on <code>Create fork</code></li>
</ul>
<h3 class="step-subheading">New Project</h3>
<p>If you create a new project, visit GitHub home and click on <code>New</code>.</p>
<ul class="step-list">
    <li>Select your organization as owner</li>
    <li>Key in your repository name</li>
    <li>Add a description</li>
    <li>Set visibility</li>
    <li>Add a README</li>
    <li>Add a .gitignore</li>
    <li>Add a licence</li>
    <li>Click on <code>Create repository</code></li>
</ul>
<h3 class="step-subheading">Clone</h3>
<p>Once the project is created, clone it on your local machine using the SSH link:</p>
<pre style="background: rgba(255, 255, 255, 0.05); padding: 10px; border-radius: 4px; margin-top: 10px; overflow-x: auto; color: var(--text-primary);"><code style="background: none; padding: 0;">git clone git@github.com:YourOrg/TheProject.git
cd TheProject</code></pre>`,
    s => {
        s.boxes = [
            { id: 'upstream', label: 'upstream', x: 1, y: 1 },
            { id: 'origin', label: 'origin', x: 4, y: 1 },
            { id: 'local', label: 'local', x: 7, y: 1 }
        ];
        s.arrows = [
            { id: 'fork-arrow', from: 'upstream', to: 'origin', label: 'Fork' },
            { id: 'clone-arrow', from: 'origin', to: 'local', label: 'Clone' }
        ];
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 2: The Main Branch",
    `<p>In version control, a "commit" is a save point; it records the current state of the project. A "branch" is a separate timeline that maintains commit history.</p>
<br/><p>The <code>main</code> branch has an infinite lifetime and represents the stable version of your project.</p>`,
    s => {
        addCommit(s, "main1", "main", 1, 1);
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 3: The Upstream Remote",
    `<p>If you do not use fork, you can skip this step.</p>
<p>By default, the local repository is linked to your organisation repository on GitHub and refers to it as <code>origin</code>. We now link the local repository to the external repository and refers to it as <code>upstream</code>.</p>
<pre style="background: rgba(255, 255, 255, 0.05); padding: 10px; border-radius: 4px; margin-top: 10px; overflow-x: auto; color: var(--text-primary);"><code style="background: none; padding: 0;">git remote add upstream git@github.com:ExternalTeam/TheProject.git\ngit fetch upstream</code></pre>
<p>In order to receive updates from the external project while avoiding conflicts with your local project, we create a new branch <code>base</code></p>
<pre style="background: rgba(255, 255, 255, 0.05); padding: 10px; border-radius: 4px; margin-top: 10px; overflow-x: auto; color: var(--text-primary);"><code style="background: none; padding: 0;">git checkout main\ngit checkout -b base\ngit push -u origin base</code></pre>`,
    s => {
        translateDown(s);
        translateRight(s, ["main"]);
        // s.arrows = [
        //     { id: "remote-origin", from: "origin", to: "local", label: "remote", dashed: true, double: true, curved: true },
        //     { id: "remote-upstream", from: "upstream", to: "local", label: "remote", dashed: true, double: true, curved: true }
        // ];
        let baseA = addCommit(s, "baseA", "base", 1, 1);
        baseA.invisible = true;
        addPath(s, "baseA", "main1", "base", true);
        let mainA = addCommit(s, "mainA", "main", 2, 1);
        mainA.invisible = true;
        addPath(s, "main1", "mainA", "main", true);
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 4: Develop Branch",
    "Create the develop branch from main immediately. This branch has an infinite lifetime. It is the integration branch, all completed features flow here before release.",
    s => {
        translateDown(s);
        addCommit(s, 'dev1', 'develop', 3, 1);
        addPath(s, 'dev1', 'main1', 'develop');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 5: Feature Branch",
    "A branch is created from develop for each feature. Commits accumulate on the feature branch. Keep commits atomic and focused on a single logical change. Multiple features can be worked on at the same time, each on a separate branch.",
    s => {
        translateDown(s);
        addCommit(s, 'feat1', 'feature', 4, 1);
        addPath(s, 'feat1', 'dev1', 'feature');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 6: Merge to Dev",
    "Once complete and reviewed, the feature merges back into develop with --no-ff to maintain a clear branch grouping in the history graph.",
    s => {
        translateDown(s);
        addCommit(s, 'dev2', 'develop', 3, 1);
        addPath(s, 'dev2', 'dev1', 'develop');
        addPath(s, 'dev2', 'feat1', 'feature');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 7: Release Branch",
    "When develop is ready for a release, create a release branch from develop. From now on only bug fixes and release-prep commits go here.",
    s => {
        translateDown(s);
        translateRight(s, ['develop', 'feature']);
        addCommit(s, 'rel1', 'release', 3, 1);
        addPath(s, 'rel1', 'dev2', 'release');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 8: Release Fix", "Existing items translate down 1 step. Release, dev and feature branches translate right 1 step. A path branches out from release into fix branch, one commit on fix branch at coordinate 2,1.", s => {
    translateDown(s);
    translateRight(s, ['release', 'develop', 'feature']);
    addCommit(s, 'fix1', 'fix', 3, 1);
    addPath(s, 'fix1', 'rel1', 'fix');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 9: Merge Fix", "Existing items translate down 1 step, a path merges from fix into release branch, one commit on release branch at coordinate 3,1.", s => {
    translateDown(s);
    addCommit(s, 'rel2', 'release', 4, 1);
    addPath(s, 'rel2', 'rel1', 'release');
    addPath(s, 'rel2', 'fix1', 'fix');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 10: Merge to Main", "Existing items translate down 1 step, a path merges from release into main branch, one commit on main branch at coordinate 1,1, a tag v1.1.0 is added on main.", s => {
    translateDown(s);
    addCommit(s, 'main2', 'main', 2, 1);
    addPath(s, 'main2', 'main1', 'main');
    addPath(s, 'main2', 'rel2', 'release');
    addTag(s, 'main2', 'v1.1.0');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 11: Merge to Dev", "Existing items translate down 1 step, a path merges from release into dev branch, one commit on dev branch at coordinate 4,1.", s => {
    translateDown(s);
    addCommit(s, 'dev3', 'develop', 5, 1);
    addPath(s, 'dev3', 'dev2', 'develop');
    addPath(s, 'dev3', 'rel2', 'release');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 12: Hot Fix", "Existing items translate down 1 step, a path branches from main into fix branch, one commit on fix branch at coordinate 2,1.", s => {
    translateDown(s);
    addCommit(s, 'hotfix1', 'fix', 3, 1);
    addPath(s, 'hotfix1', 'main2', 'fix');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 13: Merge to Main", "Existing items translate down 1 step, a path merges from fix into main branch, one commit on main branch at coordinate 1,1, a tag v1.1.1 is added on main.", s => {
    translateDown(s);
    addCommit(s, 'main3', 'main', 2, 1);
    addPath(s, 'main3', 'main2', 'main');
    addPath(s, 'main3', 'hotfix1', 'fix');
    addTag(s, 'main3', 'v1.1.1');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 14: Merge to Dev", "Existing items translate down 1 step, a path merges from fix into main branch [wait, actually dev branch], one commit on dev branch at coordinate 4,1.", s => {
    translateDown(s);
    addCommit(s, 'dev4', 'develop', 5, 1);
    addPath(s, 'dev4', 'dev3', 'develop');
    addPath(s, 'dev4', 'hotfix1', 'fix');
}));

// Rendering Engine
let currentStep = -1;
let isAnimating = false;

const pathsLayer = document.getElementById('paths-layer');
const commitsLayer = document.getElementById('commits-layer');
const labelsLayer = document.getElementById('labels-layer');
const guidelinesLayer = document.getElementById('guidelines-layer');
const titleEl = document.getElementById('step-title');
const descEl = document.getElementById('step-description');
const currentStepEl = document.getElementById('current-step');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getPathD(from, to, square = false) {
    const startX = from.x * config.cellW;
    const startY = from.y * config.cellH;
    let endX = to.x * config.cellW;
    const endY = to.y * config.cellH;

    // Fix for SVG filters vanishing on 0-width bounding boxes (WebKit bug)
    if (startX === endX) {
        endX += 0.01;
    }

    if (square) {
        return `M ${startX} ${startY} L ${startX} ${endY} L ${endX} ${endY}`;
    }

    const c1x = startX;
    const c1y = startY + (endY - startY) / 2;
    const c2x = endX;
    const c2y = startY + (endY - startY) / 2;

    return `M ${startX} ${startY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${endY}`;
}

function computeDiff(oldState, newState) {
    if (!oldState) {
        return {
            addedC: newState.commits, removedC: [], keptC: [],
            addedP: newState.paths, removedP: [], keptP: [],
            addedT: newState.tags, removedT: [], keptT: []
        };
    }
    const oldC = new Map(oldState.commits.map(c => [c.id, c]));
    const newC = new Map(newState.commits.map(c => [c.id, c]));
    const oldP = new Map(oldState.paths.map(p => [p.id, p]));
    const newP = new Map(newState.paths.map(p => [p.id, p]));
    const oldT = new Map(oldState.tags.map(t => [t.id, t]));
    const newT = new Map(newState.tags.map(t => [t.id, t]));

    return {
        addedC: [...newC.values()].filter(c => !oldC.has(c.id)),
        removedC: [...oldC.values()].filter(c => !newC.has(c.id)),
        keptC: [...newC.values()].filter(c => oldC.has(c.id)),
        addedP: [...newP.values()].filter(p => !oldP.has(p.id)),
        removedP: [...oldP.values()].filter(p => !newP.has(p.id)),
        keptP: [...newP.values()].filter(p => oldP.has(p.id)),
        addedT: [...newT.values()].filter(t => !oldT.has(t.id)),
        removedT: [...oldT.values()].filter(t => !newT.has(t.id)),
        keptT: [...newT.values()].filter(t => oldT.has(t.id))
    };
}

function updateGuidelines(state) {
    let maxY = 0;
    state.commits.forEach(c => {
        if (c.y > maxY) maxY = c.y;
    });

    const activeBranches = new Map();
    state.commits.forEach(c => {
        if (!activeBranches.has(c.branch)) activeBranches.set(c.branch, c.x);
        else if (c.y > maxY) activeBranches.set(c.branch, c.x);
    });
    // Ensure we track latest X
    state.commits.sort((a, b) => b.y - a.y).forEach(c => {
        if (!activeBranches.has(c.branch)) activeBranches.set(c.branch, c.x);
    });

    const renderedGuideIds = new Set();
    activeBranches.forEach((x, branch) => {
        const idLine = `guide-line-${branch}`;
        const idText = `guide-text-${branch}`;
        renderedGuideIds.add(idLine);
        renderedGuideIds.add(idText);

        const pxX = x * config.cellW;
        const startY = 1 * config.cellH - 20;
        const endY = (maxY + 1) * config.cellH;

        let lineEl = document.getElementById(idLine);
        if (!lineEl) {
            lineEl = document.createElementNS("http://www.w3.org/2000/svg", "line");
            lineEl.setAttribute('id', idLine);
            lineEl.setAttribute('class', 'guideline');
            lineEl.setAttribute('stroke', config.colors[branch]);
            guidelinesLayer.appendChild(lineEl);
        }
        lineEl.setAttribute('x1', pxX);
        lineEl.setAttribute('y1', startY);
        lineEl.setAttribute('x2', pxX);
        lineEl.setAttribute('y2', endY);

        let textEl = document.getElementById(idText);
        if (!textEl) {
            textEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
            textEl.setAttribute('id', idText);
            textEl.setAttribute('class', 'branch-label');
            textEl.setAttribute('fill', config.colors[branch]);
            textEl.setAttribute('text-anchor', 'middle');
            textEl.textContent = branch.charAt(0).toUpperCase() + branch.slice(1);
            guidelinesLayer.appendChild(textEl);
        }
        textEl.setAttribute('x', pxX);
        textEl.setAttribute('y', endY + 20);
    });

    Array.from(guidelinesLayer.children).forEach(el => {
        if (!renderedGuideIds.has(el.id)) el.remove();
    });
}

function updatePositions(commits, paths, tags, state) {
    const pathNodesMap = new Map();
    state.commits.forEach(c => pathNodesMap.set(c.id, c));

    paths.forEach(p => {
        let pathEl = document.getElementById(p.id);
        const fromNode = pathNodesMap.get(p.from);
        const toNode = pathNodesMap.get(p.to);
        pathEl.setAttribute('d', getPathD(fromNode, toNode, p.square));
    });

    commits.forEach(c => {
        let circleEl = document.getElementById(`circle-${c.id}`);
        circleEl.setAttribute('cx', c.x * config.cellW);
        circleEl.setAttribute('cy', c.y * config.cellH);
    });

    tags.forEach(t => {
        let tagGroup = document.getElementById(t.id);
        const commit = pathNodesMap.get(t.commitId);
        tagGroup.setAttribute('transform', `translate(${commit.x * config.cellW + 15}, ${commit.y * config.cellH - 10})`);
    });
}

function createNewItems(commits, paths, tags, state) {
    const pathNodesMap = new Map();
    state.commits.forEach(c => pathNodesMap.set(c.id, c));

    paths.forEach(p => {
        let pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
        pathEl.setAttribute('id', p.id);
        pathEl.setAttribute('class', 'branch-line');
        pathEl.setAttribute('stroke', p.color);
        pathEl.setAttribute('filter', 'url(#glow-path)');
        const d = getPathD(pathNodesMap.get(p.from), pathNodesMap.get(p.to), p.square);
        pathEl.setAttribute('d', d);
        pathsLayer.appendChild(pathEl);

        const len = pathEl.getTotalLength();
        pathEl.style.transition = 'none';
        pathEl.style.strokeDasharray = len;
        pathEl.style.strokeDashoffset = -len;
        void pathEl.offsetWidth; // Force reflow
        pathEl.style.transition = '';
    });

    commits.forEach(c => {
        let circleEl = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circleEl.setAttribute('id', `circle-${c.id}`);
        circleEl.setAttribute('class', 'commit-node');
        circleEl.setAttribute('r', '8');
        circleEl.setAttribute('fill', config.colors[c.branch]);
        circleEl.setAttribute('filter', 'url(#glow)');
        circleEl.setAttribute('cx', c.x * config.cellW);
        circleEl.setAttribute('cy', c.y * config.cellH);
        circleEl.style.opacity = '0';
        if (c.invisible) circleEl.setAttribute('data-invisible', 'true');
        commitsLayer.appendChild(circleEl);
    });

    tags.forEach(t => {
        let tagGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
        tagGroup.setAttribute('id', t.id);
        tagGroup.setAttribute('class', 'tag-group');

        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute('class', 'tag-bg');
        rect.setAttribute('width', '50');
        rect.setAttribute('height', '20');

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute('class', 'tag-text');
        text.setAttribute('x', '25');
        text.setAttribute('y', '14');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = t.text;

        tagGroup.appendChild(rect);
        tagGroup.appendChild(text);
        labelsLayer.appendChild(tagGroup);

        const commit = pathNodesMap.get(t.commitId);
        tagGroup.setAttribute('transform', `translate(${commit.x * config.cellW + 15}, ${commit.y * config.cellH - 10})`);
        tagGroup.style.opacity = '0';
    });
}

function renderExtras(boxes = [], arrows = [], commits = []) {
    const layer = document.getElementById('boxes-layer');
    if (!layer) return;

    if (boxes.length === 0 && arrows.length === 0) {
        layer.style.opacity = '0';
        return;
    }

    layer.style.opacity = '1';

    let boxMap = new Map();
    boxes.forEach(b => {
        let cx = b.x * config.cellW;
        let cy = b.y * config.cellH;
        let w = 120;
        let h = 80;

        if (b.id === 'local' && commits.length > 0) {
            let minX = Math.min(...commits.map(c => c.x));
            let maxX = Math.max(...commits.map(c => c.x));
            let minY = Math.min(...commits.map(c => c.y));
            let maxY = Math.max(1, Math.max(...commits.map(c => c.y)));

            let topY = minY * config.cellH - 60;
            let bottomY = (maxY + 1) * config.cellH + 50;

            cx = ((minX + maxX) / 2) * config.cellW;
            cy = (topY + bottomY) / 2;
            w = (maxX - minX) * config.cellW + 140;
            h = bottomY - topY;
        }

        boxMap.set(b.id, { cx, cy, w, h });

        let rectId = `box-rect-${b.id}`;
        let rect = document.getElementById(rectId);
        if (!rect) {
            rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            rect.setAttribute('id', rectId);
            rect.setAttribute('class', 'diagram-box');
            rect.setAttribute('rx', 8);
            rect.style.transition = 'x 0.6s, y 0.6s, width 0.6s, height 0.6s';
            layer.appendChild(rect);
        }
        rect.setAttribute('x', cx - w / 2);
        rect.setAttribute('y', cy - h / 2);
        rect.setAttribute('width', w);
        rect.setAttribute('height', h);

        let textId = `box-text-${b.id}`;
        let text = document.getElementById(textId);
        if (!text) {
            text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute('id', textId);
            text.setAttribute('class', 'box-label');
            text.style.transition = 'x 0.6s, y 0.6s';
            layer.appendChild(text);
        }
        text.setAttribute('x', cx);
        text.setAttribute('y', cy + h / 2 + 20);
        text.textContent = b.label;
    });

    arrows.forEach(a => {
        let b1 = boxMap.get(a.from);
        let b2 = boxMap.get(a.to);
        if (!b1 || !b2) return;

        let pathId = `arrow-path-${a.id}`;
        let path = document.getElementById(pathId);
        if (!path) {
            path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute('id', pathId);
            path.setAttribute('class', 'diagram-arrow');
            path.style.transition = 'd 0.6s';
            layer.appendChild(path);
        }

        let sx, sy, ex, ey, d;
        let tx, ty;

        if (a.curved) {
            if (a.from === 'upstream') {
                sx = b1.cx + b1.w / 2;
                sy = b1.cy - b1.h / 2 + 10;
                ex = b2.cx;
                ey = b2.cy - b2.h / 2 - 6;
                d = `M ${sx} ${sy} C ${sx + 100} ${sy}, ${ex} ${ey - 100}, ${ex} ${ey}`;
                tx = (sx + ex) / 2; ty = (sy + ey) / 2 - 30;
            } else if (a.from === 'origin') {
                sx = b1.cx + b1.w / 2;
                sy = b1.cy - b1.h / 2 + 10;
                ex = b2.cx - b2.w / 2 - 6;
                ey = b2.cy - b2.h / 2 + 20;
                d = `M ${sx} ${sy} C ${sx + 50} ${sy}, ${ex - 50} ${ey}, ${ex} ${ey}`;
                tx = (sx + ex) / 2; ty = (sy + ey) / 2 - 20;
            }
        } else {
            sx = b1.cx + b1.w / 2;
            sy = b1.cy;
            ex = b2.cx - b2.w / 2 - 8;
            const fixedSy = a.from === 'upstream' ? b1.cy : 1 * config.cellH;
            const fixedEy = 1 * config.cellH;
            d = `M ${sx} ${fixedSy} L ${ex} ${fixedEy}`;
            tx = (sx + ex) / 2; ty = fixedSy - 10;
        }

        path.setAttribute('d', d);

        if (a.dashed) {
            path.style.strokeDasharray = '6 4';
        } else {
            path.style.strokeDasharray = 'none';
        }
        if (a.double) {
            path.setAttribute('marker-start', 'url(#arrowhead-reverse)');
            path.setAttribute('marker-end', 'url(#arrowhead)');
        } else {
            path.removeAttribute('marker-start');
            path.setAttribute('marker-end', 'url(#arrowhead)');
        }

        let textId = `arrow-text-${a.id}`;
        let text = document.getElementById(textId);
        if (!text) {
            text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute('id', textId);
            text.setAttribute('class', 'arrow-label');
            text.style.transition = 'x 0.6s, y 0.6s';
            layer.appendChild(text);
        }
        text.setAttribute('x', tx);
        text.setAttribute('y', ty);
        text.textContent = a.label;
    });

    let boxIds = new Set(boxes.map(b => b.id));
    let arrowIds = new Set(arrows.map(a => a.id));
    Array.from(layer.children).forEach(el => {
        if (el.tagName === 'rect' || (el.tagName === 'text' && el.id && el.id.startsWith('box-'))) {
            let id = el.id.replace('box-rect-', '').replace('box-text-', '');
            if (!boxIds.has(id)) el.remove();
        }
        if (el.tagName === 'path' || (el.tagName === 'text' && el.id && el.id.startsWith('arrow-'))) {
            let id = el.id.replace('arrow-path-', '').replace('arrow-text-', '');
            if (!arrowIds.has(id)) el.remove();
        }
    });
}

async function goToStep(newIndex) {
    if (isAnimating || newIndex === currentStep) return;

    isAnimating = true;
    prevBtn.disabled = true;
    nextBtn.disabled = true;

    const isForward = newIndex > currentStep;
    const oldState = currentStep >= 0 ? stepsData[currentStep] : null;
    const newState = stepsData[newIndex];

    titleEl.textContent = newState.title;
    descEl.innerHTML = newState.description;
    currentStepEl.textContent = newIndex;

    updateGuidelines(newState);
    renderExtras(newState.boxes, newState.arrows, newState.commits);
    const diff = computeDiff(oldState, newState);

    if (isForward) {
        // Step 1: Move existing elements
        updatePositions(diff.keptC, diff.keptP, diff.keptT, newState);
        if (oldState) await sleep(600);

        // Step 2: Draw new paths
        createNewItems(diff.addedC, diff.addedP, diff.addedT, newState);
        document.getElementById('paths-layer').getBoundingClientRect(); // CRITICAL: force reflow just like reverse animation
        await sleep(20);

        diff.addedP.forEach(p => {
            const el = document.getElementById(p.id);
            if (el) {
                el.style.transition = 'stroke-dashoffset 0.6s linear';
                el.style.strokeDashoffset = '0';
            }
        });
        if (diff.addedP.length > 0) {
            await sleep(610);
            diff.addedP.forEach(p => {
                const el = document.getElementById(p.id);
                if (el) { el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; }
            });
        }

        // Step 3: Show new commits and tags
        diff.addedC.forEach(c => {
            if (c.invisible) return;
            const el = document.getElementById(`circle-${c.id}`);
            if (el) el.style.opacity = '1';
        });
        diff.addedT.forEach(t => {
            const el = document.getElementById(t.id);
            if (el) el.style.opacity = '1';
        });
        if (diff.addedC.length > 0 || diff.addedT.length > 0) await sleep(310);

    } else {
        // Backward
        // Step 1: Hide removed commits and tags
        diff.removedC.forEach(c => {
            if (c.invisible) return;
            const el = document.getElementById(`circle-${c.id}`);
            if (el) el.style.opacity = '0';
        });
        diff.removedT.forEach(t => {
            const el = document.getElementById(t.id);
            if (el) el.style.opacity = '0';
        });
        if (diff.removedC.length > 0 || diff.removedT.length > 0) await sleep(300);

        // Step 2: Undraw removed paths
        diff.removedP.forEach(p => {
            const el = document.getElementById(p.id);
            if (el) {
                const len = el.getTotalLength();
                el.style.transition = 'none';
                el.style.strokeDasharray = len;
                el.style.strokeDashoffset = '0';
                p._len = len;
            }
        });
        document.getElementById('paths-layer').getBoundingClientRect(); // force reflow
        await sleep(20);

        diff.removedP.forEach(p => {
            const el = document.getElementById(p.id);
            if (el) {
                el.style.transition = '';
                el.style.strokeDashoffset = -p._len;
            }
        });
        if (diff.removedP.length > 0) await sleep(600);

        // Step 3: Remove items from DOM
        diff.removedC.forEach(c => {
            const el = document.getElementById(`circle-${c.id}`);
            if (el) el.remove();
        });
        diff.removedP.forEach(p => {
            const el = document.getElementById(p.id);
            if (el) el.remove();
        });
        diff.removedT.forEach(t => {
            const el = document.getElementById(t.id);
            if (el) el.remove();
        });

        // Step 4: Move existing elements back
        updatePositions(diff.keptC, diff.keptP, diff.keptT, newState);
        await sleep(600);
    }

    currentStep = newIndex;
    isAnimating = false;
    prevBtn.disabled = currentStep === 0;
    nextBtn.disabled = currentStep === stepsData.length - 1;
}

// Controls logic
prevBtn.addEventListener('click', () => {
    if (currentStep > 0) {
        goToStep(currentStep - 1);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentStep < stepsData.length - 1) {
        goToStep(currentStep + 1);
    }
});

// Initial Render
goToStep(0);
