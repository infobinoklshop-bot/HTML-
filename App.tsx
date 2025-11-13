
import React from 'react';
import { ParameterMappingDialog } from './components/ParameterMappingDialog';

function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-7xl">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-emerald-500">
            AI Product Parameter Mapper
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Map supplier parameters to your store's dictionary with AI-powered suggestions.
          </p>
        </header>
        <main>
          <ParameterMappingDialog />
        </main>
      </div>
    </div>
  );
}

export default App;
