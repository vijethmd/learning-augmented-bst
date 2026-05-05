export const paperNotes = {
  title: "Learning-Augmented Binary Search Trees",
  citation: "Lin, Luo, Woodruff. ICML 2022.",
  summary:
    "The paper augments treaps with oracle-derived rank or frequency predictions so frequently accessed keys move closer to the root while preserving treap operations such as search, insertion, deletion, successor, and range queries.",
  implementationNote:
    "This demo implements the paper's core practical idea: assign treap priorities from predicted access frequencies and compare against a classical random-priority treap under synthetic workloads."
};
