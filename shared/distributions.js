import { createSeededRandom } from "./random.js";

function normalize(values) {
  const total = values.reduce((sum, value) => sum + value, 0);
  return values.map((value) => value / total);
}

export function generateTrueDistribution({ keyCount, distribution, skew = 1.15 }) {
  const values = Array.from({ length: keyCount }, (_, index) => {
    const rank = index + 1;

    if (distribution === "uniform") {
      return 1;
    }

    if (distribution === "step") {
      return rank <= Math.max(3, Math.floor(keyCount * 0.2)) ? 7 : 1;
    }

    return 1 / Math.pow(rank, skew);
  });

  return normalize(values);
}

export function generatePredictedDistribution({
  trueDistribution,
  oracleMode,
  oracleNoise,
  seed
}) {
  const random = createSeededRandom(seed + 17);
  const baseline = Array.from({ length: trueDistribution.length }, () => random());

  if (oracleMode === "random") {
    return normalize(baseline);
  }

  if (oracleMode === "adversarial") {
    const reversed = [...trueDistribution].reverse();
    return normalize(
      reversed.map((value, index) => {
        const mix = baseline[index] * oracleNoise + value * (1 - oracleNoise);
        return Math.max(mix, 1e-6);
      })
    );
  }

  return normalize(
    trueDistribution.map((value, index) => {
      const mix = value * (1 - oracleNoise) + baseline[index] * oracleNoise;
      return Math.max(mix, 1e-6);
    })
  );
}

export function sampleAccessSequence(weights, sampleCount, seed) {
  const random = createSeededRandom(seed + 91);
  const cumulative = [];
  let running = 0;

  for (const weight of weights) {
    running += weight;
    cumulative.push(running);
  }

  const accesses = [];
  for (let index = 0; index < sampleCount; index += 1) {
    const target = random();
    const keyIndex = cumulative.findIndex((value) => value >= target);
    accesses.push(keyIndex + 1);
  }

  return accesses;
}
