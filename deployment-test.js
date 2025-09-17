#!/usr/bin/env node

/**
 * Deployment Test Script
 * Tests that all routes work correctly in both development and production modes
 */

import fetch from 'node-fetch';

const BASE_URL = process.env.NODE_ENV === 'production' 
  ? `http://localhost:5000`
  : `http://localhost:5000`;

async function testRoutes() {
  console.log('🚀 Testing deployment configuration...\n');
  
  const tests = [
    {
      name: 'Health Check',
      method: 'GET',
      url: '/health',
      expectedStatus: 200
    },
    {
      name: 'Authentication - Valid Login',
      method: 'POST',
      url: '/auth/login',
      body: { email: 'admin@empresaa.com', password: '123456' },
      expectedStatus: 200
    },
    {
      name: 'Authentication - Invalid Login',
      method: 'POST',
      url: '/auth/login',
      body: { email: 'wrong@email.com', password: 'wrong' },
      expectedStatus: 401
    },
    {
      name: 'Credentials - No Token',
      method: 'GET',
      url: '/credentials',
      expectedStatus: 401
    },
    {
      name: 'Frontend - Root Route',
      method: 'GET',
      url: '/',
      expectedStatus: 200,
      contentType: 'text/html'
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const options = {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
        }
      };

      if (test.body) {
        options.body = JSON.stringify(test.body);
      }

      const response = await fetch(`${BASE_URL}${test.url}`, options);
      
      if (response.status === test.expectedStatus) {
        console.log(`✅ ${test.name} - PASSED`);
        passed++;
      } else {
        console.log(`❌ ${test.name} - FAILED (Expected ${test.expectedStatus}, got ${response.status})`);
        failed++;
      }
    } catch (error) {
      console.log(`❌ ${test.name} - ERROR: ${error.message}`);
      failed++;
    }
  }

  console.log(`\n📊 Test Results:`);
  console.log(`   Passed: ${passed}`);
  console.log(`   Failed: ${failed}`);
  console.log(`   Total:  ${tests.length}`);
  
  if (failed === 0) {
    console.log('\n🎉 All deployment tests passed! Ready for production.');
  } else {
    console.log('\n⚠️  Some tests failed. Please review the configuration.');
    process.exit(1);
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testRoutes().catch(console.error);
}

export { testRoutes };