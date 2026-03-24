// Simple Tabs component
import React from 'react';

export const Tabs = ({ children }: { children: React.ReactNode }) => (
  <div>{children}</div>
);

export const TabsList = ({ children }: { children: React.ReactNode }) => (
  <div className="flex border-b border-gray-700">{children}</div>
);

export const TabsContent = ({ children }: { children: React.ReactNode }) => (
  <div>{children}</div>
);
