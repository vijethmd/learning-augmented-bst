import express from "express";
import cors from "cors";
import { generatePredictedDistribution, generateTrueDistribution, sampleAccessSequence } from "../../shared/distributions.js";
import { evaluateTreaps } from "../../shared/treap.js";
import { paperNotes } from "../../shared/paperNotes.js";

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_, response) => {
  response.json({ ok: true });
});

app.get("/api/paper", (_, response) => {
  response.json(paperNotes);
});

app.post("/api/simulate", (request, response) => {
  const {
    keyCount = 21,
    queryCount = 1200,
    distribution = "zipf",
    oracleMode = "perfect",
    oracleNoise = 0.18,
    skew = 1.15,
    seed = 7
  } = request.body ?? {};

  const boundedKeyCount = Math.min(Math.max(Number(keyCount), 5), 63);
  const boundedQueryCount = Math.min(Math.max(Number(queryCount), 100), 10000);
  const safeSeed = Number(seed) || 7;

  const trueDistribution = generateTrueDistribution({
    keyCount: boundedKeyCount,
    distribution,
    skew: Number(skew)
  });

  const predictedDistribution = generatePredictedDistribution({
    trueDistribution,
    oracleMode,
    oracleNoise: Number(oracleNoise),
    seed: safeSeed
  });

  const accesses = sampleAccessSequence(trueDistribution, boundedQueryCount, safeSeed);
  const rangeBounds = {
    min: Math.floor(boundedKeyCount * 0.25),
    max: Math.ceil(boundedKeyCount * 0.6)
  };

  const evaluation = evaluateTreaps({
    keyCount: boundedKeyCount,
    accesses,
    trueDistribution,
    predictedDistribution,
    seed: safeSeed,
    rangeBounds
  });

  response.json({
    config: {
      keyCount: boundedKeyCount,
      queryCount: boundedQueryCount,
      distribution,
      oracleMode,
      oracleNoise: Number(oracleNoise),
      skew: Number(skew),
      seed: safeSeed
    },
    trueDistribution,
    predictedDistribution,
    accessesPreview: accesses.slice(0, 18),
    rangeBounds,
    ...evaluation
  });
});

app.listen(port, () => {
  console.log(`Learning-Augmented BST server listening on http://localhost:${port}`);
});
