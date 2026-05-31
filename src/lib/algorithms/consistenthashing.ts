import type { AnimationStep, HashServerNode, HashKeyNode, HashRingState } from "@/lib/animation/types";

// Hash functions are simulated using static angles on a 360 degree ring
const SERVER_ANGLES: Record<number, { label: string; angle: number }> = {
  10: { label: "Server A", angle: 60 },
  20: { label: "Server B", angle: 180 },
  30: { label: "Server C", angle: 300 },
  40: { label: "Server D", angle: 120 },
};

export function createConsistentHashingSteps(values: number[]): AnimationStep[] {
  const steps: AnimationStep[] = [];
  let stepIdCount = 0;

  let activeServers: HashServerNode[] = [];
  let activeKeys: HashKeyNode[] = [];

  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    activeAngle?: number,
    highlightClockwiseFrom?: number,
    highlightClockwiseTo?: number,
    metadata?: Record<string, string>
  ) {
    steps.push({
      id: `ch-${stepIdCount++}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "Total Servers": String(activeServers.length),
        "Total Keys": String(activeKeys.length),
        ...metadata
      },
      hashRingState: {
        servers: activeServers.map((s) => ({ ...s })),
        keys: activeKeys.map((k) => ({ ...k })),
        activeAngle,
        highlightClockwiseFrom,
        highlightClockwiseTo
      }
    });
  }

  // Initial step
  addStep(
    "Initialize Consistent Hashing Ring",
    "A virtual ring represented as a 360-degree range. Requests travel clockwise to find the first active server node.",
    1
  );

  // Process operations
  for (let idx = 0; idx < values.length; idx++) {
    const val = values[idx];
    const isServerOp = Math.abs(val) < 1000;
    const isAdd = val > 0;
    
    // Clear highlights
    activeServers.forEach((s) => s.active = false);
    activeKeys.forEach((k) => k.active = false);

    if (isServerOp) {
      const serverId = Math.abs(val);
      const serverDef = SERVER_ANGLES[serverId];
      if (!serverDef) continue;

      if (isAdd) {
        // Add Server
        if (!activeServers.some((s) => s.id === String(serverId))) {
          const newNode: HashServerNode = {
            id: String(serverId),
            label: serverDef.label,
            angle: serverDef.angle,
            active: true
          };
          activeServers.push(newNode);
          activeServers.sort((a, b) => a.angle - b.angle);

          addStep(
            `Add Server: ${serverDef.label}`,
            `Hash the IP/ID of "${serverDef.label}" to angle ${serverDef.angle}° and place it on the Consistent Hashing Ring.`,
            2,
            serverDef.angle
          );

          // Remap keys impacted by this server
          if (activeKeys.length > 0) {
            // Re-calculate mapping for keys
            activeKeys.forEach((keyNode) => {
              const prevMapping = keyNode.mappedServerId;
              const mapped = findNearestServer(keyNode.angle, activeServers);
              keyNode.mappedServerId = mapped?.id;
              
              if (prevMapping !== keyNode.mappedServerId) {
                keyNode.active = true;
                addStep(
                  `Remap Key ${keyNode.label}`,
                  `Key "${keyNode.label}" at ${keyNode.angle}° re-routes clockwise to the newly added "${mapped?.label}".`,
                  3,
                  keyNode.angle,
                  keyNode.angle,
                  mapped?.angle
                );
                keyNode.active = false;
              }
            });
          }
        }
      } else {
        // Remove Server
        const sIdx = activeServers.findIndex((s) => s.id === String(serverId));
        if (sIdx !== -1) {
          const removedDef = SERVER_ANGLES[serverId];
          activeServers.splice(sIdx, 1);
          
          addStep(
            `Remove Server: ${removedDef.label}`,
            `Remove "${removedDef.label}" at ${removedDef.angle}° from the Consistent Hashing Ring. Any keys mapped to it must be re-routed.`,
            4,
            removedDef.angle
          );

          // Remap keys that mapped to this server
          activeKeys.forEach((keyNode) => {
            if (keyNode.mappedServerId === String(serverId)) {
              const mapped = findNearestServer(keyNode.angle, activeServers);
              keyNode.mappedServerId = mapped?.id;
              keyNode.active = true;
              
              addStep(
                `Re-route Key ${keyNode.label}`,
                `Key "${keyNode.label}" at ${keyNode.angle}° now routes clockwise to the next server "${mapped?.label || "None"}" at ${mapped?.angle || "None"}°.`,
                5,
                keyNode.angle,
                keyNode.angle,
                mapped ? mapped.angle : undefined
              );
              keyNode.active = false;
            }
          });
        }
      }
    } else {
      // Key Query Routing: val is e.g. 1000 + angle
      const angle = val % 1000;
      const keyId = `K${idx}`;
      const mapped = findNearestServer(angle, activeServers);
      
      const newKey: HashKeyNode = {
        id: keyId,
        label: keyId,
        angle,
        mappedServerId: mapped?.id,
        active: true
      };
      
      activeKeys.push(newKey);

      addStep(
        `Route Key: ${keyId}`,
        `Hash key "${keyId}" to angle ${angle}°. Search clockwise to find the first active server node.`,
        6,
        angle
      );

      if (mapped) {
        addStep(
          `Key Mapped to ${mapped.label}`,
          `Travel clockwise along the ring from ${angle}° until reaching "${mapped.label}" at ${mapped.angle}°.`,
          7,
          mapped.angle,
          angle,
          mapped.angle
        );
      } else {
        addStep(
          "No Servers Available",
          `No active server nodes on the ring. Key "${keyId}" cannot be mapped.`,
          8,
          angle
        );
      }
    }
  }

  addStep(
    "Consistent Hashing Simulation Completed",
    "Consistent hashing prevents re-hashing all keys when nodes scale up or down. Only a small fraction of keys are remapped!",
    9
  );

  return steps;
}

// Clockwise nearest server finder
function findNearestServer(angle: number, servers: HashServerNode[]): HashServerNode | null {
  if (servers.length === 0) return null;
  
  // Find first server with angle >= key angle
  for (const server of servers) {
    if (server.angle >= angle) {
      return server;
    }
  }
  // Wrap around to first server if key angle exceeds all server angles
  return servers[0];
}
