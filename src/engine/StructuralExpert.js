export class StructuralExpert {
    static analyze(nodes, beams, gravity) {
        let maxStress = 0;
        let criticalBeam = null;
        let totalDamage = 0;
        let brokenCount = 0;

        beams.forEach(beam => {
            if (beam.broken) {
                brokenCount++;
                return;
            }
            if (beam.stress > maxStress) {
                maxStress = beam.stress;
                criticalBeam = beam;
            }
            totalDamage += beam.damage;
        });

        const stressRatio = criticalBeam ? (maxStress / criticalBeam.material.strength) : 0;
        
        let status = "STABLE";
        let prediction = "Structure is holding well under current loads.";
        let failureMode = "NONE";
        let timeToCollapse = "INFINITY";

        if (brokenCount > 0) {
            status = "COLLAPSING";
            prediction = `Structural integrity compromised. ${brokenCount} load-bearing elements failed.`;
            failureMode = "CHAIN_REACTION";
            timeToCollapse = "SECONDS";
        } else if (stressRatio > 0.9) {
            status = "CRITICAL";
            prediction = "Structure is on the verge of spontaneous collapse.";
            failureMode = "MATERIAL_FAILURE";
            timeToCollapse = "IMMINENT";
        } else if (stressRatio > 0.6) {
            status = "STRESSED";
            prediction = "Significant deformation detected. Long-term fatigue will cause failure.";
            failureMode = "FATIGUE";
            timeToCollapse = "MINUTES";
        }

        // Specific material warnings
        if (criticalBeam?.material.name === 'Brittle Glass' && stressRatio > 0.4) {
            prediction = "Glass Everest is highly brittle. Any slight oscillation will cause catastrophic shattering.";
        }

        if (gravity < -50) {
            prediction = "Extreme gravity detected. Structure is being compressed beyond architectural limits.";
        }

        return {
            status,
            prediction,
            failureMode,
            timeToCollapse,
            stressRatio,
            integrity: Math.max(0, 100 - (totalDamage * 10) - (brokenCount * 20))
        };
    }
}
