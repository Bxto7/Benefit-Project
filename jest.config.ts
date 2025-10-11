import nextJest from 'next/jest.js';
const createJestConfig = nextJest({ dir: './' });

const config = {
    testEnvironment: 'jest-environment-jsdom',
    testMatch: ['<rootDir>/tests/**/*.test.(ts|tsx)'],
    setupFilesAfterEnv: ['<rootDir>/tests/setupTests.ts'],
    moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',   // para usar alias "@/..."
},
};

export default createJestConfig(config);
