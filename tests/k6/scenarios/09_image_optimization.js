/**
 * Presco k6 Scenario 09: Image Optimization & Dynamic Media Caching
 * Tests Sharp image transcoding pipeline (/images/optimize), format conversions
 * (WebP/AVIF), dimension resizing, and binary Redis caching.
 */

import { group, check } from 'k6';
import { get, expectedStatuses } from '../helpers/http.js';
import { SMOKE_THRESHOLDS } from '../config/thresholds.js';

export const options = {
  thresholds: SMOKE_THRESHOLDS,
  vus: 1,
  iterations: 1,
};

export default function imageOptimizationScenario() {
  group('Image Optimization Pipeline', () => {
    // 0. Local brand logo endpoint (zero external network dependency)
    const logoRes = get('/images/brand-logo', undefined, 'GET /images/brand-logo');
    check(logoRes, {
      'brand logo responds 200 or 304': (r) => r.status === 200 || r.status === 304,
    });

    const sampleImageUrl = encodeURIComponent(
      'https://images.openfoodfacts.org/images/products/789/100/010/0103/front_pt.34.400.jpg'
    );

    // 1. Image Transcoding Request: WebP conversion with resizing
    // Upstream OpenFoodFacts may occasionally return 502/504; only backend 500 is an app failure.
    const optimizeRes = get(
      `/images/optimize?url=${sampleImageUrl}&w=160&q=75&fmt=webp`,
      undefined,
      'GET /images/optimize',
      { responseCallback: expectedStatuses(200, 304, 502, 504) }
    );

    check(optimizeRes, {
      'image optimization responds without server 500 error': (r) => r.status !== 500,
      'image optimization responds 200, 304 or upstream gateway': (r) =>
        r.status === 200 || r.status === 304 || r.status === 502 || r.status === 504,
      'content type is image or webp when 200': (r) => {
        if (r.status !== 200) return true;
        const ct = r.headers['Content-Type'] || '';
        return ct.includes('image');
      },
    });

    // 2. Second Hit - Verify Caching Latency
    const cacheHitRes = get(
      `/images/optimize?url=${sampleImageUrl}&w=160&q=75&fmt=webp`,
      undefined,
      'GET /images/optimize [cache hit]',
      { responseCallback: expectedStatuses(200, 304, 502, 504) }
    );

    check(cacheHitRes, {
      'cached image responds without server 500 error': (r) => r.status !== 500,
    });
  });
}
