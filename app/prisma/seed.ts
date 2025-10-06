import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const USERS_FILE_PATH = path.join(process.cwd(), 'data', 'users.json')
  
  if (!fs.existsSync(USERS_FILE_PATH)) {
    console.error('Users JSON file not found!')
    return
  }
  
  try {
    // Read existing users from JSON
    const jsonUsers = JSON.parse(fs.readFileSync(USERS_FILE_PATH, 'utf8'))
    
    // For each user in the JSON file
    for (const jsonUser of jsonUsers) {
      // Check if user already exists in database (ignore storeId uniqueness by using findFirst)
      const existingUser = await prisma.user.findFirst({
        where: { email: jsonUser.email }
      })

      const hashed = await bcrypt.hash(jsonUser.password, 12)

      if (!existingUser) {
        await prisma.user.create({
          data: {
            name: `${jsonUser.firstName} ${jsonUser.lastName}`,
            email: jsonUser.email,
            password: hashed,
            role: jsonUser.isAdmin ? 'ADMIN' : 'CLIENT'
          }
        })
        console.log(`User ${jsonUser.email} imported successfully`)
      } else {
        // Ensure password is hashed
        if (!existingUser.password.startsWith('$2')) {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: { password: hashed }
          })
          console.log(`User ${jsonUser.email} password upgraded to hashed`)
        } else {
          console.log(`User ${jsonUser.email} already exists in database, skipping`)
        }
      }
    }
    
    // Ensure a SUPER_ADMIN exists (dev bootstrap)
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@admin.com'
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || '12345678'
    const superAdminHash = await bcrypt.hash(superAdminPassword, 12)
    const existingSuper = await prisma.user.findFirst({ where: { email: superAdminEmail } })
    if (existingSuper) {
      await prisma.user.update({
        where: { id: existingSuper.id },
        data: {
          role: 'SUPER_ADMIN',
          password: superAdminHash,
          storeId: null,
          name: 'Super Admin'
        }
      })
    } else {
      await prisma.user.create({
        data: {
          name: 'Super Admin',
          email: superAdminEmail,
          password: superAdminHash,
          role: 'SUPER_ADMIN'
        }
      })
    }
    console.log(`Super admin ready at ${superAdminEmail}`)
    
    console.log('User migration completed successfully')
  } catch (error) {
    console.error('Error during user migration:', error)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 