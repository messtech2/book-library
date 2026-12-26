import mongoose from 'mongoose';
import {describe, it, expect, beforeAll, beforeEach, afterAll, afterEach } from 'vitest';
import { User } from '../models/user.js';
import { seedDemoUsers } from './demoUsers.js'
import app from '../app.js';
import request from 'supertest';




beforeAll(async () => {
const demo = process.env.MONGO_URL_TEST;
    if (!demo ) {
        throw new Error('MONGO_URL_TEST is not defined');
    }
await mongoose.connect(demo);

});

beforeEach(async () => {
await User.deleteMany({});

});

afterEach(async () => {
delete process.env.DEMO_MODE
});

afterAll(async () => {
await mongoose.disconnect();
});


describe ('seedDemoUsers', () => {
  it('creates a member and a librarian demo user when DEMO_MODE is true', async () => {
   process.env.DEMO_MODE = 'true';
    await seedDemoUsers()
   await User.find({}).then(users => {
      expect(users.length).toBe(2);
      const roles = users.map(user => user.role);
      expect(roles).toContain('member');
      expect(roles).toContain('librarian');
    });

    });



  it('gives the demo users the right roles', async () => {
   process.env.DEMO_MODE = 'true';
    await seedDemoUsers()
   await User.find({}).then(users => {
      const memberUser = users.find(user => user.role === 'member');
      const librarianUser = users.find(user => user.role === 'librarian');
      expect(memberUser).toBeDefined();
      expect(librarianUser).toBeDefined();
    });
  });

  it('gives the demo users the right email addresses', async () => {
    process.env.DEMO_MODE = 'true';
    await seedDemoUsers()
    await User.find({}).then(users => {
      const memberUser = users.find(user => user.role === 'member');
      const librarianUser = users.find(user => user.role === 'librarian');
      expect(memberUser?.email).toBe('member@demo.local');
      expect(librarianUser?.email).toBe('librarian@demo.local'); 

    });
  });
it('lets a demo user log in with the demo password', async () => {
  process.env.DEMO_MODE = 'true'
  await seedDemoUsers()
  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'member@demo.local', password: 'DemoPass123' })
  expect(response.status).toBe(200)
  expect(response.body.role).toBe('member')
})

  it('does nothing when DEMO_MODE is not true', async () => {
    process.env.DEMO_MODE = 'false';
    await seedDemoUsers()
    await User.find({}).then(users => {
      expect(users.length).toBe(0);
    });
  });
  it('does not create duplicates when it runs twice', async() => {
    process.env.DEMO_MODE = 'true';
    await seedDemoUsers()
    await seedDemoUsers()
   await User.find({}).then(users => {
      expect(users.length).toBe(2);
    });
  });

  
  });

  
  