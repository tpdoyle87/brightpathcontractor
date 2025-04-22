import { ReactNode } from "react";
import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

interface PolicyLayoutProps {
  children: ReactNode;
  title: string;
  description: string;
}

const PolicyLayout = ({ children, title, description }: PolicyLayoutProps) => {
  return (
    <>
      <Helmet>
        <title>{title} - BrightPath Contractors</title>
        <meta name="description" content={description} />
      </Helmet>
      
      <div className="min-h-screen flex flex-col">
        <Header />
        
        <main className="flex-grow bg-white py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            {children}
          </div>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default PolicyLayout;