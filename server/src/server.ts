import app from './app.js';
import connectDb from './db.js';
import { seedDemoUsers } from './seed/demoUsers.js';

  
const PORT = process.env.PORT || 4000;

await connectDb();

await seedDemoUsers();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});