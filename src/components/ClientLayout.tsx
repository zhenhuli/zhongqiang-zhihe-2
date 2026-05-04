"use client";

import { ReactNode } from "react";
import Navigation from "@/components/Navigation";
import { WeatherProvider } from "@/components/WeatherProvider";

interface ClientLayoutProps {
  children: ReactNode;
}

const ClientLayout = ({ children }: ClientLayoutProps) => {
  return (
    <WeatherProvider>
      <Navigation />
      <main className="pb-8">{children}</main>
    </WeatherProvider>
  );
};

export default ClientLayout;
