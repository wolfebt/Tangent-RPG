const state = {
    assetManifest: {
        Fantasy: {
            World: {
                tree: { src: 'tree.png', name: 'Tree' }
            }
        }
    }
};

const activeMap = {
    layers: Array.from({ length: 10 }, (_, i) => ({
        id: `layer_${i}`,
        objects: Array.from({ length: 100 }, (_, j) => ({
            id: `obj_${i}_${j}`,
            assetId: 'Fantasy.World.tree',
            x: Math.random() * 1000,
            y: Math.random() * 1000,
            scale: 1,
            rotation: 0
        }))
    }))
};

const worldX = 500;
const worldY = 500;

class FakeImage {
    constructor() {
        this.src = '';
        this.width = 50;
        this.height = 50;
    }
}

function originalHitDetection() {
    let foundObject = null;
    for (const layer of [...activeMap.layers].reverse()) {
        for (const obj of [...layer.objects].reverse()) {
            const [category, subCategory, assetId] = obj.assetId.split('.');
            const assetData = state.assetManifest[category]?.[subCategory]?.[assetId];
            if (assetData) {
                const img = new FakeImage();
                img.src = assetData.src;
                const dx = worldX - obj.x;
                const dy = worldY - obj.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                const asset = img;
                if (dist < (Math.max(asset.width, asset.height) * obj.scale) / 2) {
                    foundObject = obj;
                    break;
                }
            }
        }
        if(foundObject) break;
    }
    return foundObject;
}

const assetCache = {
    'Fantasy.World.tree': { width: 50, height: 50 }
};

function optimizedHitDetection() {
    let foundObject = null;
    for (const layer of [...activeMap.layers].reverse()) {
        for (const obj of [...layer.objects].reverse()) {
            const assetData = assetCache[obj.assetId];
            if (assetData) {
                const dx = worldX - obj.x;
                const dy = worldY - obj.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < (Math.max(assetData.width, assetData.height) * obj.scale) / 2) {
                    foundObject = obj;
                    break;
                }
            }
        }
        if(foundObject) break;
    }
    return foundObject;
}

const iterations = 10000;

console.time('Original');
for (let i = 0; i < iterations; i++) {
    originalHitDetection();
}
console.timeEnd('Original');

console.time('Optimized');
for (let i = 0; i < iterations; i++) {
    optimizedHitDetection();
}
console.timeEnd('Optimized');
