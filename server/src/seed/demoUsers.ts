import bcrypt from 'bcryptjs'
import { User } from '../models/user.js'

const DEMO_PASSWORD = 'DemoPass123'

const demoUsers = [
  {
    firstName: 'Demo',
    lastName: 'Member',
    email: 'member@demo.local',
    role: 'member',
  },
  {
    firstName: 'Demo',
    lastName: 'Librarian',
    email: 'librarian@demo.local',
    role: 'librarian',
  },
] as const

export const seedDemoUsers = async () => {
  if (process.env.DEMO_MODE !== 'true') return

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)

  for (const demoUser of demoUsers) {
    const exists = await User.findOne({ email: demoUser.email })
    if (!exists) {
      await User.create({ ...demoUser, passwordHash })
    }
  }
}
