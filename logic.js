const config = {
    cellW: 80,
    cellH: 70,
    colors: {
        main: 'var(--color-main)',
        dev: 'var(--color-dev)',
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
    commits: [], paths: [], tags: []
});

function createNextState(prevState, title, description, applyFn) {
    let newState = {
        title,
        description,
        commits: prevState.commits.map(c => ({ ...c })),
        paths: prevState.paths.map(p => ({ ...p })),
        tags: prevState.tags.map(t => ({ ...t }))
    };
    applyFn(newState);
    return newState;
}

const translateDown = (s) => s.commits.forEach(c => c.y += 1);
const translateRight = (s, branches) => s.commits.forEach(c => {
    if (branches.includes(c.branch)) c.x += 1;
});
const addCommit = (s, id, branch, x, y) => {
    const prevs = s.commits.filter(c => c.branch === branch).sort((a, b) => b.y - a.y);
    const prev = prevs[0];
    const newCommit = { id, branch, x, y };
    s.commits.push(newCommit);
    if (prev) {
        s.paths.push({ id: `path-${id}-${prev.id}`, from: id, to: prev.id, color: config.colors[branch] });
    }
    return newCommit;
};
const addPath = (s, fromId, toId, branchColorStr) => {
    s.paths.push({ id: `path-${fromId}-${toId}`, from: fromId, to: toId, color: config.colors[branchColorStr] });
};
const addTag = (s, commitId, text) => {
    s.tags.push({ id: `tag-${commitId}-${text}`, commitId, text });
};

// Build State Machine
stepsData.push(createNextState(stepsData[0], "Step 1: Initial Commit", "One commit on the main branch, at coordinate 1,1 (top left).", s => {
    addCommit(s, 'main1', 'main', 1, 1);
}));

stepsData.push(createNextState(stepsData[1], "Step 2: Dev Branch", "Existing items translate down 1 step, a path branches out from main into dev branch, one commit on dev branch at coordinate 2,1.", s => {
    translateDown(s);
    addCommit(s, 'dev1', 'dev', 2, 1);
    addPath(s, 'dev1', 'main1', 'dev');
}));

stepsData.push(createNextState(stepsData[2], "Step 3: Feature Branch", "Existing items translate down 1 step, a path branches out from dev into feature branch, one commit on feature branch at coordinate 3,1.", s => {
    translateDown(s);
    addCommit(s, 'feat1', 'feature', 3, 1);
    addPath(s, 'feat1', 'dev1', 'feature');
}));

stepsData.push(createNextState(stepsData[3], "Step 4: Merge to Dev", "Existing items translate down 1 step, a path merges from feature into dev branch, one commit on dev branch at coordinate 2,1.", s => {
    translateDown(s);
    addCommit(s, 'dev2', 'dev', 2, 1);
    addPath(s, 'dev2', 'feat1', 'feature');
}));

stepsData.push(createNextState(stepsData[4], "Step 5: Release Branch", "Existing items translate down 1 step. Dev and feature branches translate right 1 step. A path branches out from dev into release branch, one commit on release branch at coordinate 2,1.", s => {
    translateDown(s);
    translateRight(s, ['dev', 'feature']);
    addCommit(s, 'rel1', 'release', 2, 1);
    addPath(s, 'rel1', 'dev2', 'release');
}));

stepsData.push(createNextState(stepsData[5], "Step 6: Release Fix", "Existing items translate down 1 step. Release, dev and feature branches translate right 1 step. A path branches out from release into fix branch, one commit on fix branch at coordinate 2,1.", s => {
    translateDown(s);
    translateRight(s, ['release', 'dev', 'feature']);
    addCommit(s, 'fix1', 'fix', 2, 1);
    addPath(s, 'fix1', 'rel1', 'fix');
}));

stepsData.push(createNextState(stepsData[6], "Step 7: Merge Fix", "Existing items translate down 1 step, a path merges from fix into release branch, one commit on release branch at coordinate 3,1.", s => {
    translateDown(s);
    addCommit(s, 'rel2', 'release', 3, 1);
    addPath(s, 'rel2', 'fix1', 'fix');
}));

stepsData.push(createNextState(stepsData[7], "Step 8: Merge to Main", "Existing items translate down 1 step, a path merges from release into main branch, one commit on main branch at coordinate 1,1, a tag v1.1.0 is added on main.", s => {
    translateDown(s);
    addCommit(s, 'main2', 'main', 1, 1);
    addPath(s, 'main2', 'rel2', 'release');
    addTag(s, 'main2', 'v1.1.0');
}));

stepsData.push(createNextState(stepsData[8], "Step 9: Merge to Dev", "Existing items translate down 1 step, a path merges from release into dev branch, one commit on dev branch at coordinate 4,1.", s => {
    translateDown(s);
    addCommit(s, 'dev3', 'dev', 4, 1);
    addPath(s, 'dev3', 'rel2', 'release');
}));

stepsData.push(createNextState(stepsData[9], "Step 10: Hot Fix", "Existing items translate down 1 step, a path branches from main into fix branch, one commit on fix branch at coordinate 2,1.", s => {
    translateDown(s);
    addCommit(s, 'hotfix1', 'fix', 2, 1);
    addPath(s, 'hotfix1', 'main2', 'fix');
}));

stepsData.push(createNextState(stepsData[10], "Step 11: Merge to Main", "Existing items translate down 1 step, a path merges from fix into main branch, one commit on main branch at coordinate 1,1, a tag v1.1.1 is added on main.", s => {
    translateDown(s);
    addCommit(s, 'main3', 'main', 1, 1);
    addPath(s, 'main3', 'hotfix1', 'fix');
    addTag(s, 'main3', 'v1.1.1');
}));

stepsData.push(createNextState(stepsData[11], "Step 12: Merge to Dev", "Existing items translate down 1 step, a path merges from fix into main branch [wait, actually dev branch], one commit on dev branch at coordinate 4,1.", s => {
    translateDown(s);
    addCommit(s, 'dev4', 'dev', 4, 1);
    addPath(s, 'dev4', 'hotfix1', 'fix');
}));

// Rendering Engine
let currentStep = 0;
const pathsLayer = document.getElementById('paths-layer');
const commitsLayer = document.getElementById('commits-layer');
const labelsLayer = document.getElementById('labels-layer');
const guidelinesLayer = document.getElementById('guidelines-layer');
const titleEl = document.getElementById('step-title');
const descEl = document.getElementById('step-description');
const currentStepEl = document.getElementById('current-step');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

function getPathD(from, to) {
    const startX = from.x * config.cellW;
    const startY = from.y * config.cellH;
    const endX = to.x * config.cellW;
    const endY = to.y * config.cellH;

    const c1x = startX;
    const c1y = startY + (endY - startY) / 2;
    const c2x = endX;
    const c2y = startY + (endY - startY) / 2;

    return `M ${startX} ${startY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${endY}`;
}

function renderState(stateIndex) {
    const state = stepsData[stateIndex];

    // Update texts
    titleEl.textContent = state.title;
    descEl.textContent = state.description;
    currentStepEl.textContent = stateIndex;

    // Calculate Grid Extremes for Guidelines
    let maxY = 0;
    state.commits.forEach(c => {
        if (c.y > maxY) maxY = c.y;
    });

    const activeBranches = new Map();
    state.commits.forEach(c => {
        if (!activeBranches.has(c.branch)) activeBranches.set(c.branch, c.x);
        else if (c.y > maxY) activeBranches.set(c.branch, c.x); // Keep track of latest X. Actually, just take latest X seen.
    });
    // Let's accurately get the current X of each active branch in this step:
    state.commits.sort((a, b) => b.y - a.y).forEach(c => {
        if (!activeBranches.has(c.branch)) activeBranches.set(c.branch, c.x); // Since sorted by descending y, we grab the latest X first.
    });

    const renderedGuideIds = new Set();
    activeBranches.forEach((x, branch) => {
        const idLine = `guide-line-${branch}`;
        const idText = `guide-text-${branch}`;
        renderedGuideIds.add(idLine);
        renderedGuideIds.add(idText);

        const pxX = x * config.cellW;
        const startY = 1 * config.cellH - 20; // Top of diagram
        const endY = (maxY + 1) * config.cellH;

        // Draw Guideline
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

        // Draw Branch Label Bottom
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

    // Sync paths
    const pathNodesMap = new Map();
    state.commits.forEach(c => pathNodesMap.set(c.id, c));

    const renderedPathIds = new Set();
    state.paths.forEach(p => {
        renderedPathIds.add(p.id);
        let pathEl = document.getElementById(p.id);
        const fromNode = pathNodesMap.get(p.from);
        const toNode = pathNodesMap.get(p.to);

        const d = getPathD(fromNode, toNode);

        if (!pathEl) {
            pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
            pathEl.setAttribute('id', p.id);
            pathEl.setAttribute('class', 'branch-line');
            pathEl.setAttribute('stroke', p.color);
            pathEl.setAttribute('filter', 'url(#glow-path)');
            pathsLayer.appendChild(pathEl);

            // Allow layout before setting 'd' for transition, but since it's new, set immediately then transition works going forward
            pathEl.setAttribute('d', d);
        } else {
            pathEl.setAttribute('d', d);
        }
    });

    // Sync Commits
    const renderedCommitIds = new Set();
    state.commits.forEach(c => {
        renderedCommitIds.add(c.id);
        let circleEl = document.getElementById(`circle-${c.id}`);
        const cx = c.x * config.cellW;
        const cy = c.y * config.cellH;

        if (!circleEl) {
            circleEl = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circleEl.setAttribute('id', `circle-${c.id}`);
            circleEl.setAttribute('class', 'commit-node');
            circleEl.setAttribute('r', '8');
            circleEl.setAttribute('fill', config.colors[c.branch]);
            circleEl.setAttribute('filter', 'url(#glow)');
            commitsLayer.appendChild(circleEl);

            circleEl.setAttribute('cx', cx);
            circleEl.setAttribute('cy', cy);
        } else {
            circleEl.setAttribute('cx', cx);
            circleEl.setAttribute('cy', cy);
        }
    });

    // Sync Tags
    const renderedTagIds = new Set();
    state.tags.forEach(t => {
        renderedTagIds.add(t.id);
        let tagGroup = document.getElementById(t.id);
        const commit = pathNodesMap.get(t.commitId);
        const cx = commit.x * config.cellW;
        const cy = commit.y * config.cellH;
        const transformStr = `translate(${cx + 15}, ${cy - 10})`;

        if (!tagGroup) {
            tagGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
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

            tagGroup.setAttribute('transform', transformStr);
        } else {
            tagGroup.setAttribute('transform', transformStr);
        }
    });

    // Cleanup removed elements (when navigating backwards)
    Array.from(pathsLayer.children).forEach(el => {
        if (!renderedPathIds.has(el.id)) el.remove();
    });
    Array.from(commitsLayer.children).forEach(el => {
        const cId = el.id.replace('circle-', '');
        if (!renderedCommitIds.has(cId)) el.remove();
    });
    Array.from(labelsLayer.children).forEach(el => {
        if (!renderedTagIds.has(el.id)) el.remove();
    });
    Array.from(guidelinesLayer.children).forEach(el => {
        if (!renderedGuideIds.has(el.id)) el.remove();
    });

    // Controls state
    prevBtn.disabled = stateIndex === 0;
    nextBtn.disabled = stateIndex === stepsData.length - 1;
}

// Controls logic
prevBtn.addEventListener('click', () => {
    if (currentStep > 0) {
        currentStep--;
        renderState(currentStep);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentStep < stepsData.length - 1) {
        currentStep++;
        renderState(currentStep);
    }
});

// Initial Render
renderState(currentStep);
