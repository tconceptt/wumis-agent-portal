import Image from 'next/image';
import WumisLookup from '@/components/WumisLookup';
import { getAllUtilities } from '@/lib/queries';

interface UtilityOption {
  slug: string;
  name: string;
}

export default async function Home() {
  let utilities: UtilityOption[] = [];

  try {
    const utilitiesData = await getAllUtilities();
    utilities = utilitiesData.map((utility) => ({
      slug: utility.slug.trim().toLowerCase(),
      name: utility.name,
    }));
  } catch (error) {
    console.error('Failed to load utilities:', error);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Page Header */}
        <header className="text-center mb-10 sm:mb-14">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center mb-5">
              <Image
                src="/wumis-logo.png"
                alt="WUMIS Logo"
                width={180}
                height={60}
                priority
                className="h-12 sm:h-14 lg:h-16 w-auto"
              />
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight mb-4">
            Portal for Bank Agents
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Convert legacy customer codes to WUMIS format
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main>
          <WumisLookup utilities={utilities} />
        </main>

        {/* Footer */}
        <footer className="mt-16 sm:mt-20">
          {/* Partner Logos */}
          <div className="grid grid-cols-2 md:flex md:flex-row items-center justify-center gap-6 sm:gap-8 md:gap-10 lg:gap-12 mb-8 px-4">
            <div className="flex items-center justify-center">
              <Image
                src="/mowe-logo.png"
                alt="Ministry of Water and Energy"
                width={120}
                height={60}
                className="h-14 sm:h-16 md:h-14 w-auto"
              />
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="/Daf_Tech_Logo.png"
                alt="DAF Tech ICT Solutions"
                width={140}
                height={60}
                className="h-14 sm:h-16 md:h-14 w-auto"
              />
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="/intaps-logo.png"
                alt="Intaps Software Engineering"
                width={120}
                height={60}
                className="h-14 sm:h-16 md:h-14 w-auto"
              />
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="/Yaybe_Logo.png"
                alt="Yaybe"
                width={100}
                height={60}
                className="h-14 sm:h-16 md:h-14 w-auto"
              />
            </div>
          </div>
          
          {/* Copyright */}
          <div className="text-center border-t border-slate-200 pt-6">
            <p className="text-sm text-slate-500">
              &copy; {new Date().getFullYear()} WUMIS Portal · For internal use only
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
