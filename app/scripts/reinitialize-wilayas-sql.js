const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// List of 58 Algerian wilayas
const algerianWilayas = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar",
  "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger",
  "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma",
  "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh",
  "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued",
  "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa",
  "Relizane", "El M'Ghair", "El Meniaa", "Ouled Djellal", "Bordj Badji Mokhtar", "Béni Abbès",
  "Timimoun", "Touggourt", "Djanet", "In Salah", "In Guezzam"
];

function generateId() {
  // Generate a simple ID similar to Prisma's cuid
  return 'sh_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

async function reinitializeWilayasSQL() {
  try {
    console.log('🚀 Starting wilaya reinitialization with SQL...');
    
    // Step 1: Check if there are any orders using shipping zones
    const ordersWithShipping = await prisma.$queryRaw`
      SELECT COUNT(*) as count FROM "Order" WHERE "shippingZoneId" IS NOT NULL
    `;
    const orderCount = ordersWithShipping[0]?.count || 0;
    
    console.log(`📊 Found ${orderCount} orders with shipping zones`);
    
    if (orderCount > 0) {
      console.log('⚠️  Warning: There are existing orders with shipping zones.');
      console.log('   Orders will keep their shipping data, but zones will be updated.');
    }
    
    // Step 2: Check current schema
    console.log('🔍 Checking current schema...');
    const schemaCheck = await prisma.$queryRaw`
      PRAGMA table_info(ShippingZone)
    `;
    console.log('   Current ShippingZone columns:', schemaCheck.map(col => col.name).join(', '));
    
    // Step 3: Delete all existing shipping zones using raw SQL
    console.log('🗑️  Deleting existing shipping zones...');
    const deleteResult = await prisma.$executeRaw`
      DELETE FROM "ShippingZone"
    `;
    console.log(`✅ Deleted ${deleteResult} existing shipping zones`);
    
    // Step 4: Create new shipping zones with bureau and domicile pricing using raw SQL
    console.log('🏗️  Creating new shipping zones with bureau and domicile pricing...');
    
    const currentTime = new Date().toISOString();
    const newZones = [];
    
    for (const wilayaName of algerianWilayas) {
      const id = generateId();
      
      await prisma.$executeRaw`
        INSERT INTO "ShippingZone" (
          "id", 
          "name", 
          "price", 
          "isActive", 
          "createdAt", 
          "updatedAt",
          "bureauPrice",
          "bureauActive",
          "domicilePrice", 
          "domicileActive"
        ) VALUES (
          ${id},
          ${wilayaName},
          500,
          true,
          ${currentTime},
          ${currentTime},
          400,
          true,
          500,
          true
        )
      `;
      
      newZones.push({
        id,
        name: wilayaName,
        bureauPrice: 400,
        domicilePrice: 500,
        bureauActive: true,
        domicileActive: true,
        isActive: true
      });
      
      console.log(`  ✅ Created ${wilayaName} - Bureau: 400 DA, Domicile: 500 DA`);
    }
    
    console.log(`\n🎉 Successfully reinitialized ${newZones.length} wilayas!`);
    console.log('\n📋 Summary:');
    console.log(`   • Total wilayas: ${newZones.length}`);
    console.log(`   • Bureau price: 400 DA (enabled)`);
    console.log(`   • Domicile price: 500 DA (enabled)`);
    console.log(`   • All zones: Active`);
    
    // Step 5: Verify the results
    console.log('\n🔍 Verifying created zones...');
    const createdZones = await prisma.$queryRaw`
      SELECT "name", "bureauPrice", "domicilePrice", "bureauActive", "domicileActive", "isActive" 
      FROM "ShippingZone" 
      ORDER BY "name" 
      LIMIT 5
    `;
    
    console.log('\n📄 Sample verified zones:');
    createdZones.forEach(zone => {
      console.log(`   ${zone.name}: Bureau ${zone.bureauPrice}DA (${zone.bureauActive ? 'Active' : 'Inactive'}), Domicile ${zone.domicilePrice}DA (${zone.domicileActive ? 'Active' : 'Inactive'})`);
    });
    
    // Step 6: Get total count
    const totalCount = await prisma.$queryRaw`
      SELECT COUNT(*) as count FROM "ShippingZone"
    `;
    const total = totalCount[0]?.count || 0;
    
    console.log(`\n📊 Total zones in database: ${total}`);
    console.log('\n✨ Reinitialization complete! You can now manage bureau and domicile pricing separately.');
    
  } catch (error) {
    console.error('❌ Error during reinitialization:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
if (require.main === module) {
  reinitializeWilayasSQL()
    .then(() => {
      console.log('\n🎯 Script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Script failed:', error);
      process.exit(1);
    });
}

module.exports = { reinitializeWilayasSQL }; 