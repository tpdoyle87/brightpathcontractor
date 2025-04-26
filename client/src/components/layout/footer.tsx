import { Link } from "wouter";
import { 
  HardHat, 
  MapPin, 
  Phone, 
  Mail,
  List,
  Grid3X3,
  Map
  //Twitter,
  //Instagram
} from "lucide-react";
import PopularCities from "./popular-cities";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-8">
          <div className="xl:col-span-2">
            <div className="font-heading font-bold text-2xl mb-4 flex items-center">
              <HardHat className="text-yellow-500 mr-2" />
              <span>BrightPath</span>
            </div>
            <p className="text-gray-400 mb-4">
              Find the perfect local contractor for your home improvement and construction needs.
            </p>
            <div className="flex items-center">
              <Link href="/sitemap" className="inline-flex items-center text-gray-300 hover:text-white transition-colors">
                <Map className="h-4 w-4 mr-2" />
                <span>HTML Site Map</span>
              </Link>
              <span className="mx-3 text-gray-600">|</span>
              <Link href="/all-contractors" className="inline-flex items-center text-gray-300 hover:text-white transition-colors">
                <List className="h-4 w-4 mr-2" />
                <span>Directory</span>
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-gray-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/directory" className="text-gray-400 hover:text-white transition-colors">
                  Directory
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-400 hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/all-cities" className="text-gray-400 hover:text-white transition-colors">
                  All Cities
                </Link>
              </li>
              <li>
                <Link href="/all-contractors" className="text-gray-400 hover:text-white transition-colors">
                  All Contractors
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/auth" className="text-gray-400 hover:text-white transition-colors">
                  Login / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Popular Categories</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/category/general-contractors" className="text-gray-400 hover:text-white transition-colors">
                  General Contractors
                </Link>
              </li>
              <li>
                <Link href="/category/electricians" className="text-gray-400 hover:text-white transition-colors">
                  Electricians
                </Link>
              </li>
              <li>
                <Link href="/category/plumbers" className="text-gray-400 hover:text-white transition-colors">
                  Plumbers
                </Link>
              </li>
              <li>
                <Link href="/category/painters" className="text-gray-400 hover:text-white transition-colors">
                  Painters
                </Link>
              </li>
              <li>
                <Link href="/category/hvac" className="text-gray-400 hover:text-white transition-colors">
                  HVAC
                </Link>
              </li>
              <li>
                <Link href="/category/concrete" className="text-gray-400 hover:text-white transition-colors">
                  Concrete
                </Link>
              </li>
              <li>
                <Link href="/category/landscapers" className="text-gray-400 hover:text-white transition-colors">
                  Landscapers
                </Link>
              </li>
            </ul>
          </div>

          {/* Directory Navigation */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Directory</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/all-contractors?page=1" className="text-gray-400 hover:text-white transition-colors">
                  Contractors - Page 1
                </Link>
              </li>
              <li>
                <Link href="/all-contractors?page=2" className="text-gray-400 hover:text-white transition-colors">
                  Contractors - Page 2
                </Link>
              </li>
              <li>
                <Link href="/all-cities?page=1" className="text-gray-400 hover:text-white transition-colors">
                  All Cities - Page 1
                </Link>
              </li>
              <li>
                <Link href="/all-cities?page=2" className="text-gray-400 hover:text-white transition-colors">
                  All Cities - Page 2
                </Link>
              </li>
              <li>
                <Link href="/category/electricians/florida" className="text-gray-400 hover:text-white transition-colors">
                  Electricians in Florida
                </Link>
              </li>
              <li>
                <Link href="/category/plumbers/florida" className="text-gray-400 hover:text-white transition-colors">
                  Plumbers in Florida
                </Link>
              </li>
              <li>
                <Link href="/sitemap" className="text-gray-400 hover:text-white transition-colors font-medium">
                  View Complete Site Map »
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <MapPin className="mt-1 mr-3 text-gray-400 h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-gray-400">
                  Orlando, FL
                </span>
              </li>
              <li className="flex items-center">
                <Phone className="mr-3 text-gray-400 h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-gray-400">(479) 397-2125</span>
              </li>
              <li className="flex items-center">
                <Mail className="mr-3 text-gray-400 h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-gray-400">info@brightpathcontractor.com</span>
              </li>
            </ul>
          </div>
          
          {/* Popular Cities Column */}
          <div>
            <PopularCities />
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} BrightPath Contractor. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-4 md:gap-6 justify-center">
            <Link href="/sitemap" className="text-gray-400 hover:text-white text-sm transition-colors" aria-label="View our Site Map">Site Map</Link>
            <Link href="/privacy-policy" className="text-gray-400 hover:text-white text-sm transition-colors" aria-label="Read our Privacy Policy">Privacy Policy</Link>
            <Link href="/terms-of-service" className="text-gray-400 hover:text-white text-sm transition-colors" aria-label="Read our Terms of Service">Terms of Service</Link>
            <Link href="/cookie-policy" className="text-gray-400 hover:text-white text-sm transition-colors" aria-label="Read our Cookie Policy">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;