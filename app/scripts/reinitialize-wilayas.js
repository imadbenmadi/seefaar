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

async function reinitializeWilayas() {
  try {
    console.log('🚀 Starting wilaya reinitialization...');
    
    // Step 1: Check if there are any orders using shipping zones
    const ordersWithShipping = await prisma.order.count({
      where: {
        shippingZoneId: {
          not: null
        }
      }
    });
    
    console.log(`📊 Found ${ordersWithShipping} orders with shipping zones`);
    
    if (ordersWithShipping > 0) {
      console.log('⚠️  Warning: There are existing orders with shipping zones.');
      console.log('   Orders will keep their shipping data, but zones will be updated.');
    }
    
    // Step 2: Delete all existing shipping zones
    console.log('🗑️  Deleting existing shipping zones...');
    const deleteResult = await prisma.shippingZone.deleteMany({});
    console.log(`✅ Deleted ${deleteResult.count} existing shipping zones`);
    
    // Step 3: Create new shipping zones with bureau and domicile pricing
    console.log('🏗️  Creating new shipping zones with bureau and domicile pricing...');
    
    const newZones = [];
    for (const wilayaName of algerianWilayas) {
      const zone = await prisma.shippingZone.create({
        data: {
          name: wilayaName,
          bureauPrice: 400,     // Bureau delivery price
          domicilePrice: 500,   // Domicile delivery price
          bureauActive: true,   // Bureau delivery enabled
          domicileActive: true, // Domicile delivery enabled
          isActive: true,       // Zone is active
        },
      });
      
      newZones.push(zone);
      console.log(`  ✅ Created ${wilayaName} - Bureau: 400 DA, Domicile: 500 DA`);
    }
    
    console.log(`\n🎉 Successfully reinitialized ${newZones.length} wilayas!`);
    console.log('\n📋 Summary:');
    console.log(`   • Total wilayas: ${newZones.length}`);
    console.log(`   • Bureau price: 400 DA (enabled)`);
    console.log(`   • Domicile price: 500 DA (enabled)`);
    console.log(`   • All zones: Active`);
    
    // Step 4: Display sample of created zones
    console.log('\n📄 Sample created zones:');
    newZones.slice(0, 5).forEach(zone => {
      console.log(`   ${zone.name}: Bureau ${zone.bureauPrice}DA, Domicile ${zone.domicilePrice}DA`);
    });
    
    if (newZones.length > 5) {
      console.log(`   ... and ${newZones.length - 5} more zones`);
    }
    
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
  reinitializeWilayas()
    .then(() => {
      console.log('\n🎯 Script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Script failed:', error);
      process.exit(1);
    });
}

module.exports = { reinitializeWilayas }; 