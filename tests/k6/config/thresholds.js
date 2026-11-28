/**
 * Presco k6 Test Suite - SLA Thresholds & Metric Definitions
 */

export const SMOKE_THRESHOLDS = {
  http_req_failed: ['rate<0.05'], // <5% failure rate for smoke suite
  // Accommodate cold-start, bcrypt cost 10, 3-tier external waterfall (VTEX 1.8s), and Sharp transcoding on 2-vCPU CI runners
  http_req_duration: ['p(95)<3500', 'p(99)<10000'],
};

export const LOAD_THRESHOLDS = {
  http_req_failed: ['rate<0.03'], // <3% failure rate under sustained multi-persona load
  http_req_duration: ['p(90)<1000', 'p(95)<2000', 'p(99)<5000'],
  'http_req_duration{type:search}': ['p(95)<800'],
  'http_req_duration{type:auth}': ['p(95)<1500'], // bcrypt cost 10 under concurrency on 2-vCPU CI runner
};

export const STRESS_THRESHOLDS = {
  http_req_failed: ['rate<0.05'], // <5% failure under 100-VU peak saturation
  http_req_duration: ['p(95)<4000'],
};
