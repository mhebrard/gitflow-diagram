const config = {
    cellW: 80,
    cellH: 70,
    mapX: ux => (ux) * 80 + 20,
    mapY: uy => (4 - uy) * 70,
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
    const newCommit = { id, branch, x, y };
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
            { id: 'upstream', label: 'upstream', cx: 1, cy: 3 },
            { id: 'origin', label: 'origin', cx: 1, cy: 1 },
            { id: 'local', label: 'local', cx: 3, cy: 1 }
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
        addCommit(s, "main1", "main", 3, 1);
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 3: The Upstream Remote",
    `<p>If you do not use fork, you can skip this step.</p><br/>
<p>By default, the local repository is linked to your organisation repository on GitHub and refers to it as <code>origin</code>. We now link the local repository to the external repository and refers to it as <code>upstream</code>.</p>
<pre style="background: rgba(255, 255, 255, 0.05); padding: 10px; border-radius: 4px; margin-top: 10px; overflow-x: auto; color: var(--text-primary);"><code style="background: none; padding: 0;">git remote add upstream git@github.com:ExternalTeam/TheProject.git\ngit fetch upstream</code></pre>
<p>In order to receive updates from the external project while avoiding conflicts with your local project, we create a new branch <code>base</code></p>
<pre style="background: rgba(255, 255, 255, 0.05); padding: 10px; border-radius: 4px; margin-top: 10px; overflow-x: auto; color: var(--text-primary);"><code style="background: none; padding: 0;">git checkout main\ngit checkout -b base\ngit push -u origin base</code></pre>`,
    s => {
        translateRight(s, ['main']);
        s.arrows = [
            { id: 'fork-arrow', from: 'upstream', to: 'origin', label: 'Fork' },
            { id: 'clone-arrow', from: 'origin', to: 'local', label: 'Clone' },
            { id: "remote-origin", from: "origin", to: "local", label: "remote", dashed: true, double: true },
            { id: "remote-upstream", from: "upstream", to: "local", label: "remote", dashed: true, double: true }
        ];
        let baseA = addCommit(s, "baseA", "base", 3, 2);
        baseA.invisible = true;
        addPath(s, "baseA", "main1", "base", true);
        let mainA = addCommit(s, "mainA", "main", 4, 2);
        mainA.invisible = true;
        addPath(s, "main1", "mainA", "main", true);
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 4: Develop Branch",
    "Create the develop branch from main immediately. This branch has an infinite lifetime. It is the integration branch, all completed features flow here before release.",
    s => {
        translateDown(s);
        addCommit(s, 'dev1', 'develop', 5, 1);
        addPath(s, 'dev1', 'main1', 'develop');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 5: Feature Branch",
    "A branch is created from develop for each feature. Commits accumulate on the feature branch. Keep commits atomic and focused on a single logical change. Multiple features can be worked on at the same time, each on a separate branch.",
    s => {
        translateDown(s);
        addCommit(s, 'feat1', 'feature', 6, 1);
        addPath(s, 'feat1', 'dev1', 'feature');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 6: Merge to Dev",
    "Once complete and reviewed, the feature merges back into develop with --no-ff to maintain a clear branch grouping in the history graph.",
    s => {
        translateDown(s);
        addCommit(s, 'dev2', 'develop', 5, 1);
        addPath(s, 'dev2', 'dev1', 'develop');
        addPath(s, 'dev2', 'feat1', 'feature');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 7: Release Branch",
    "When develop is ready for a release, create a release branch from develop. From now on only bug fixes and release-prep commits go here.",
    s => {
        translateDown(s);
        translateRight(s, ['develop', 'feature']);
        addCommit(s, 'rel1', 'release', 5, 1);
        addPath(s, 'rel1', 'dev2', 'release');
    }
));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 8: Release Fix", "Existing items translate down 1 step. Release, dev and feature branches translate right 1 step. A path branches out from release into fix branch, one commit on fix branch at coordinate 5,1.", s => {
    translateDown(s);
    translateRight(s, ['release', 'develop', 'feature']);
    addCommit(s, 'fix1', 'fix', 5, 1);
    addPath(s, 'fix1', 'rel1', 'fix');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 9: Merge Fix", "Existing items translate down 1 step, a path merges from fix into release branch, one commit on release branch at coordinate 6,1.", s => {
    translateDown(s);
    addCommit(s, 'rel2', 'release', 6, 1);
    addPath(s, 'rel2', 'rel1', 'release');
    addPath(s, 'rel2', 'fix1', 'fix');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 10: Merge to Main", "Existing items translate down 1 step, a path merges from release into main branch, one commit on main branch at coordinate 4,1, a tag v1.1.0 is added on main.", s => {
    translateDown(s);
    addCommit(s, 'main2', 'main', 4, 1);
    addPath(s, 'main2', 'main1', 'main');
    addPath(s, 'main2', 'rel2', 'release');
    addTag(s, 'main2', 'v1.1.0');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 11: Merge to Dev", "Existing items translate down 1 step, a path merges from release into dev branch, one commit on dev branch at coordinate 7,1.", s => {
    translateDown(s);
    addCommit(s, 'dev3', 'develop', 7, 1);
    addPath(s, 'dev3', 'dev2', 'develop');
    addPath(s, 'dev3', 'rel2', 'release');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 12: Hot Fix", "Existing items translate down 1 step, a path branches from main into fix branch, one commit on fix branch at coordinate 5,1.", s => {
    translateDown(s);
    addCommit(s, 'hotfix1', 'fix', 5, 1);
    addPath(s, 'hotfix1', 'main2', 'fix');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 13: Merge to Main", "Existing items translate down 1 step, a path merges from fix into main branch, one commit on main branch at coordinate 4,1, a tag v1.1.1 is added on main.", s => {
    translateDown(s);
    addCommit(s, 'main3', 'main', 4, 1);
    addPath(s, 'main3', 'main2', 'main');
    addPath(s, 'main3', 'hotfix1', 'fix');
    addTag(s, 'main3', 'v1.1.1');
}));

stepsData.push(createNextState(stepsData[stepsData.length - 1], "Step 14: Merge to Dev", "Existing items translate down 1 step, a path merges from fix into main branch [wait, actually dev branch], one commit on dev branch at coordinate 7,1.", s => {
    translateDown(s);
    addCommit(s, 'dev4', 'develop', 7, 1);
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
    const startX = config.mapX(from.x);
    const startY = config.mapY(from.y);
    let endX = config.mapX(to.x);
    const endY = config.mapY(to.y);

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

    const renderedGuideIds = new Set();
    let branchNodes = {};
    state.commits.forEach(c => {
        if (!branchNodes[c.branch] || c.y > branchNodes[c.branch].y) {
            branchNodes[c.branch] = c;
        }
    });

    let maxCommitY = state.commits.length > 0 ? Math.max(...state.commits.map(c => c.y)) : 1;

    [...new Set(state.commits.map(c => c.branch))].forEach(branch => {
        let node = branchNodes[branch];
        if (!node) return;

        let idLine = `guideline-line-${branch}`;
        let idText = `guideline-text-${branch}`;
        renderedGuideIds.add(idLine);
        renderedGuideIds.add(idText);

        let lineEl = document.getElementById(idLine);
        if (!lineEl) {
            lineEl = document.createElementNS("http://www.w3.org/2000/svg", "line");
            lineEl.setAttribute('id', idLine);
            lineEl.setAttribute('class', 'guideline');
            lineEl.setAttribute('stroke', config.colors[branch]);
            guidelinesLayer.appendChild(lineEl);
        }

        let x = node.x;
        let lineX = config.mapX(x);
        let lineStartY = config.mapY(0.5); // Lower edge (label)
        let lineEndY = config.mapY(maxCommitY + 0.5); // Upper edge (oldest commit top bounds)

        lineEl.setAttribute('x1', lineX);
        lineEl.setAttribute('y1', lineStartY);
        lineEl.setAttribute('x2', lineX);
        lineEl.setAttribute('y2', lineEndY);

        let textEl = document.getElementById(idText);
        if (!textEl) {
            textEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
            textEl.setAttribute('id', idText);
            textEl.setAttribute('class', 'branch-label');
            textEl.setAttribute('fill', config.colors[branch]);
            textEl.setAttribute('text-anchor', 'middle');
            textEl.style.transition = 'x 0.6s, y 0.6s';
            textEl.textContent = branch.charAt(0).toUpperCase() + branch.slice(1);
            guidelinesLayer.appendChild(textEl);
        }
        textEl.setAttribute('x', lineX);
        textEl.setAttribute('y', config.mapY(0.5) + 5);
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
        circleEl.setAttribute('cx', config.mapX(c.x));
        circleEl.setAttribute('cy', config.mapY(c.y));
    });

    tags.forEach(t => {
        let tagGroup = document.getElementById(t.id);
        const commit = pathNodesMap.get(t.commitId);
        tagGroup.setAttribute('transform', `translate(${config.mapX(commit.x) + 15}, ${config.mapY(commit.y) - 10})`);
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
        circleEl.setAttribute('cx', config.mapX(c.x));
        circleEl.setAttribute('cy', config.mapY(c.y));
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
        tagGroup.setAttribute('transform', `translate(${config.mapX(commit.x) + 15}, ${config.mapY(commit.y) - 10})`);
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
        let boxUnitW = b.w !== undefined ? b.w : 1;
        let boxUnitH = b.h !== undefined ? b.h : 1;

        let unitMinX = b.cx - 0.5;
        let unitMaxX = b.cx - 0.5 + boxUnitW;
        let unitMinY = b.cy - 0.5;
        let unitMaxY = b.cy - 0.5 + boxUnitH;

        if (b.id === 'local') {
            let branchNodes = {};
            commits.forEach(c => {
                if (!branchNodes[c.branch] || c.y > branchNodes[c.branch].y) {
                    branchNodes[c.branch] = c;
                }
            });

            commits.forEach(c => {
                if (c.x - 0.5 < unitMinX) unitMinX = c.x - 0.5;
                if (c.x + 0.5 > unitMaxX) unitMaxX = c.x + 0.5;
                if (c.y - 0.5 < unitMinY) unitMinY = c.y - 0.5;
                if (c.y + 0.5 > unitMaxY) unitMaxY = c.y + 0.5;
            });

            Object.values(branchNodes).forEach(node => {
                if (node.x - 0.5 < unitMinX) unitMinX = node.x - 0.5;
                if (node.x + 0.5 > unitMaxX) unitMaxX = node.x + 0.5;
                if (node.y + 0.5 > unitMaxY) unitMaxY = node.y + 0.5;
            });
            if (0 < unitMinY) unitMinY = 0;
        }

        let svgMinX = config.mapX(unitMinX);
        let svgMaxX = config.mapX(unitMaxX);
        let svgMinY = config.mapY(unitMaxY);
        let svgMaxY = config.mapY(unitMinY);

        let cx = (svgMinX + svgMaxX) / 2;
        let cy = (svgMinY + svgMaxY) / 2;
        let w = Math.abs(svgMaxX - svgMinX);
        let h = Math.abs(svgMaxY - svgMinY);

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

        if (a.id === 'fork-arrow') {
            sx = b1.cx - b1.w / 2 - 14;
            sy = b1.cy;
            ex = b2.cx - b2.w / 2 - 14;
            ey = b2.cy;
            let midX = sx - 40;
            d = `M ${sx} ${sy} L ${midX} ${sy} L ${midX} ${ey} L ${ex} ${ey}`;
            tx = midX + 20; ty = (sy + ey) / 2;
        } else if (a.id === 'clone-arrow') {
            sx = b1.cx + b1.w / 2 + 14;
            sy = b1.cy;
            ex = b2.cx - b2.w / 2 - 14;
            ey = b1.cy;
            d = `M ${sx} ${sy} L ${ex} ${ey}`;
            tx = (sx + ex) / 2; ty = sy - 10;
        } else if (a.id === 'remote-upstream') {
            sx = b1.cx + b1.w / 2 + 23;
            sy = b1.cy;
            ex = b2.cx;
            ey = b2.cy - b2.h / 2 - 14;
            d = `M ${sx} ${sy} L ${ex} ${sy} L ${ex} ${ey}`;
            tx = (sx + ex) / 2; ty = sy - 10;
        } else if (a.id === 'remote-origin') {
            sx = b1.cx + b1.w / 2 + 23;
            sy = b1.cy - 25;
            ex = b2.cx - b2.w / 2 - 14;
            ey = b1.cy - 25;
            d = `M ${sx} ${sy} L ${ex} ${ey}`;
            tx = (sx + ex) / 2; ty = sy - 10;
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
