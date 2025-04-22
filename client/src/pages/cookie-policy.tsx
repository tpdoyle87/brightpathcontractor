import PolicyLayout from "@/components/layout/policy-layout";
import { Link } from "wouter";

const CookiePolicy = () => {
  return (
    <PolicyLayout
      title="Cookie Policy"
      description="Learn about how BrightPath Contractors uses cookies and similar technologies on our website."
    >
      <div>
        <h1 className="font-heading font-bold text-3xl md:text-4xl mb-6">Cookie Policy</h1>
        <p className="text-gray-500 mb-8">Last updated: April 22, 2025</p>
        
        <div className="prose prose-lg max-w-none">
          <h2>What Are Cookies</h2>
          <p>
            As is common practice with almost all professional websites, this site uses cookies, 
            which are tiny files that are downloaded to your computer, to improve your experience. 
            This page describes what information they gather, how we use it, and why we sometimes 
            need to store these cookies. We will also share how you can prevent these cookies from 
            being stored, however, this may downgrade or 'break' certain elements of the site's functionality.
          </p>
          
          <h2>How We Use Cookies</h2>
          <p>
            We use cookies for a variety of reasons detailed below. Unfortunately, in most cases, 
            there are no industry standard options for disabling cookies without completely disabling 
            the functionality and features they add to this site. It is recommended that you leave on 
            all cookies if you are not sure whether you need them or not in case they are used to provide 
            a service that you use.
          </p>
          
          <h2>The Cookies We Set</h2>
          
          <h3>Account related cookies</h3>
          <p>
            If you create an account with us, we will use cookies for the management of the signup 
            process and general administration. These cookies will usually be deleted when you log out, 
            however, in some cases, they may remain afterward to remember your site preferences when logged out.
          </p>
          
          <h3>Login related cookies</h3>
          <p>
            We use cookies when you are logged in so that we can remember this fact. This prevents you 
            from having to log in every single time you visit a new page. These cookies are typically 
            removed or cleared when you log out to ensure that you can only access restricted features 
            and areas when logged in.
          </p>
          
          <h3>Site preferences cookies</h3>
          <p>
            In order to provide you with a great experience on this site, we provide the functionality 
            to set your preferences for how this site runs when you use it. In order to remember your 
            preferences, we need to set cookies so that this information can be called whenever you 
            interact with a page that is affected by your preferences.
          </p>
          
          <h2>Third-Party Cookies</h2>
          <p>
            In some special cases, we also use cookies provided by trusted third parties. The following 
            section details which third-party cookies you might encounter through this site.
          </p>
          <ul>
            <li>
              This site uses Google Analytics, which is one of the most widespread and trusted analytics 
              solutions on the web, to help us understand how you use the site and ways that we can improve 
              your experience. These cookies may track things such as how long you spend on the site and 
              the pages that you visit so we can continue to produce engaging content.
            </li>
            <li>
              We also use social media buttons and/or plugins on this site that allow you to connect with 
              your social network in various ways. For these to work, social media sites including Facebook, 
              Twitter, and LinkedIn, will set cookies through our site which may be used to enhance your 
              profile on their site or contribute to the data they hold for various purposes outlined in 
              their respective privacy policies.
            </li>
          </ul>
          
          <h2>Disabling Cookies</h2>
          <p>
            You can prevent the setting of cookies by adjusting the settings on your browser (see your 
            browser Help for how to do this). Be aware that disabling cookies will affect the functionality 
            of this and many other websites that you visit. Disabling cookies will usually result in also 
            disabling certain functionality and features of this site. Therefore it is recommended that 
            you do not disable cookies.
          </p>
          
          <h2>More Information</h2>
          <p>
            Hopefully, that has clarified things for you and as was previously mentioned if there is 
            something that you aren't sure whether you need or not it's usually safer to leave cookies 
            enabled in case it does interact with one of the features you use on our site.
          </p>
          <p>
            However, if you are still looking for more information, please contact us through one of our 
            preferred contact methods:
          </p>
          <ul>
            <li>Email: info@brightpathcontractors.com</li>
            <li>By visiting our <Link href="/contact" className="text-primary hover:underline">contact page</Link></li>
          </ul>
          
          <div className="my-8 flex justify-between">
            <Link href="/privacy-policy" className="text-primary hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="text-primary hover:underline">
              Terms of Service
            </Link>
          </div>
          
          <div className="mt-8">
            <Link href="/" className="text-primary hover:underline">
              &larr; Back to Home
            </Link>
          </div>
        </div>
      </div>
    </PolicyLayout>
  );
};

export default CookiePolicy;