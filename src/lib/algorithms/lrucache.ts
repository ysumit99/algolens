import type { AnimationStep, LRUNode, LRUState } from "@/lib/animation/types";

export function createLRUCacheSteps(values: number[]): AnimationStep[] {
  const steps: AnimationStep[] = [];
  let stepIdCount = 0;

  const capacity = 3;
  let hashmap: Record<string, string> = {};
  let list: LRUNode[] = [];

  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    hitOrMiss?: LRUState["hitOrMiss"],
    activeKey?: string,
    metadata?: Record<string, string>
  ) {
    steps.push({
      id: `lru-${stepIdCount++}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "Capacity": String(capacity),
        "Cache Size": `${list.length} / ${capacity}`,
        ...metadata
      },
      lruState: {
        capacity,
        hashmap: { ...hashmap },
        list: list.map((n) => ({ ...n })),
        hitOrMiss,
        activeKey
      }
    });
  }

  // Initial empty state
  addStep(
    "Initialize LRU Cache",
    "Create an empty HashMap and a Doubly Linked List with capacity 3.",
    1
  );

  // Decode operations
  for (let opIdx = 0; opIdx < values.length; opIdx++) {
    const val = values[opIdx];
    const isPut = val > 0;
    const charCode = Math.abs(Math.floor(val / 100));
    const key = String.fromCharCode(charCode);
    const value = isPut ? String(val % 100) : "";

    const opStr = isPut ? `PUT(${key}, ${value})` : `GET(${key})`;

    // Reset node states from previous operations
    list.forEach((n) => {
      n.state = "default";
    });

    if (isPut) {
      // ----------------------------------------------------
      // PUT Operation
      // ----------------------------------------------------
      addStep(
        `Start Operation: PUT(${key}, ${value})`,
        `Requested PUT operation: insert or update key "${key}" with value "${value}". First, check the HashMap.`,
        2,
        undefined,
        key,
        { Operation: opStr }
      );

      const exists = key in hashmap;

      if (exists) {
        // UPDATE case
        hashmap[key] = value;
        
        // Find node in DLL
        const nodeIdx = list.findIndex((n) => n.key === key);
        const node = list[nodeIdx];
        node.value = value;
        node.state = "active";

        addStep(
          `Key "${key}" Exists (Cache Update)`,
          `Key "${key}" was found in the HashMap. Update its value to "${value}" in both the HashMap and the DLL node.`,
          4,
          "update",
          key,
          { Operation: opStr }
        );

        // Move to Head (index 0)
        list.splice(nodeIdx, 1);
        list.unshift(node);
        node.state = "inserted";

        addStep(
          `Promote Node "${key}" to Head`,
          `Move the updated node "${key}" to the Head of the Doubly Linked List, marking it as Most Recently Used.`,
          5,
          "update",
          key,
          { Operation: opStr }
        );
      } else {
        // INSERT case
        addStep(
          `Key "${key}" Not Found (Cache Miss)`,
          `Key "${key}" is not in the HashMap. We need to create a new node and insert it.`,
          6,
          "miss",
          key,
          { Operation: opStr }
        );

        // Eviction check
        if (list.length >= capacity) {
          const tailNode = list[list.length - 1];
          tailNode.state = "evicted";
          
          addStep(
            `Cache is Full! Evict Least Recently Used`,
            `The cache capacity limit of ${capacity} is reached. Evict the Tail node "${tailNode.key}" (Least Recently Used) from the DLL.`,
            7,
            "eviction",
            tailNode.key,
            { Operation: opStr }
          );

          // Perform eviction
          delete hashmap[tailNode.key];
          list.pop();

          addStep(
            `Eviction Completed`,
            `Node "${tailNode.key}" successfully removed from both the Doubly Linked List and the HashMap index.`,
            8,
            "eviction",
            undefined,
            { Operation: opStr }
          );
        }

        // Create new node and insert at Head
        const newNode: LRUNode = {
          key,
          value,
          state: "inserted"
        };
        hashmap[key] = value;
        list.unshift(newNode);

        addStep(
          `Insert Node "${key}" at Head`,
          `Create a new node "${key}:${value}" and prepend it at the Head of the Doubly Linked List. Index it in the HashMap.`,
          9,
          "update",
          key,
          { Operation: opStr }
        );
      }
    } else {
      // ----------------------------------------------------
      // GET Operation
      // ----------------------------------------------------
      addStep(
        `Start Operation: GET(${key})`,
        `Requested GET operation: retrieve value of key "${key}". First, look up the key in the HashMap.`,
        2,
        undefined,
        key,
        { Operation: opStr }
      );

      const exists = key in hashmap;

      if (exists) {
        // GET HIT case
        const nodeIdx = list.findIndex((n) => n.key === key);
        const node = list[nodeIdx];
        node.state = "active";

        addStep(
          `Cache Hit: Node "${key}" Found`,
          `HashMap successfully located node "${key}" with value "${node.value}".`,
          10,
          "hit",
          key,
          { Operation: opStr }
        );

        // Move to Head (index 0)
        list.splice(nodeIdx, 1);
        list.unshift(node);
        node.state = "inserted";

        addStep(
          `Promote Node "${key}" to Head`,
          `Move the accessed node "${key}" to the Head of the Doubly Linked List, marking it as Most Recently Used. Return value "${node.value}".`,
          11,
          "hit",
          key,
          { Operation: opStr }
        );
      } else {
        // GET MISS case
        addStep(
          `Cache Miss: Key "${key}" Not Found`,
          `Key "${key}" is not indexed in the HashMap. Return null / undefined.`,
          12,
          "miss",
          key,
          { Operation: opStr }
        );
      }
    }
  }

  // Simulation finished
  list.forEach((n) => {
    n.state = "default";
  });
  addStep(
    "LRU Cache Simulation Completed",
    "All operations completed! The final cache state (HashMap + Doubly Linked List ordering) is preserved above.",
    13
  );

  return steps;
}
