const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function fixShippingZones() {
  try {
    console.log('Checking shipping zones...')
    
    // Get all shipping zones using the ORM (not raw SQL)
    const zones = await prisma.shippingZone.findMany()
    
    console.log(`Found ${zones.length} shipping zones`)
    
    for (const zone of zones) {
      console.log(`Zone: ${zone.name}`)
      console.log(`  - Bureau Price: ${zone.bureauPrice}`)
      console.log(`  - Domicile Price: ${zone.domicilePrice}`)
      console.log(`  - Bureau Active: ${zone.bureauActive}`)
      console.log(`  - Domicile Active: ${zone.domicileActive}`)
      console.log(`  - Is Active: ${zone.isActive}`)
      console.log('---')
    }
    
    // If no zones exist, create the 58 Algerian wilayas
    if (zones.length === 0) {
      console.log('No shipping zones found. Creating default zones...')
      
      const algerianWilayas = [
        "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar",
        "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger",
        "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma",
        "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh",
        "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued",
        "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa",
        "Relizane", "El M'Ghair", "El Meniaa", "Ouled Djellal", "Bordj Badji Mokhtar", "Béni Abbès",
        "Timimoun", "Touggourt", "Djanet", "In Salah", "In Guezzam"
      ]
      
      for (const wilaya of algerianWilayas) {
        await prisma.shippingZone.create({
          data: {
            name: wilaya,
            bureauPrice: 400,
            domicilePrice: 500,
            bureauActive: true,
            domicileActive: true,
            isActive: true
          }
        })
        console.log(`Created shipping zone: ${wilaya}`)
      }
      
      console.log('✅ All 58 shipping zones created successfully!')
    }
    
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

fixShippingZones() 