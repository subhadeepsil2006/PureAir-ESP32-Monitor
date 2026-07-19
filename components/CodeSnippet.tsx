
import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';

const CodeSnippet: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const code = `#include <ArduinoJson.h>

// Simulated or real sensor pins
// Example: MQ-135 Gas Sensor or SGP30
void setup() {
  Serial.begin(115200);
  while (!Serial) continue;
}

void loop() {
  // Replace these with actual sensor readings
  int co2 = random(400, 1200);
  int tvoc = random(0, 50);
  int pm25 = random(5, 35);
  float temp = 22.5 + (random(0, 50) / 10.0);
  int hum = random(40, 60);

  StaticJsonDocument<200> doc;
  doc["co2"] = co2;
  doc["tvoc"] = tvoc;
  doc["pm25"] = pm25;
  doc["temp"] = temp;
  doc["humidity"] = hum;

  serializeJson(doc, Serial);
  Serial.println(); // App expects newline delimiters
  
  delay(1000); // 1Hz update rate
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-emerald-500/10 p-6 rounded-3xl border border-emerald-500/20">
        <div className="flex items-center space-x-3 mb-4">
           <Terminal className="text-emerald-400 w-6 h-6" />
           <h2 className="text-xl font-bold">ESP32 Firmware</h2>
        </div>
        <p className="text-slate-400 text-sm mb-6">
          Upload this code to your ESP32 module using the Arduino IDE. 
          The app listens for JSON-formatted strings over Serial at 115,200 baud.
        </p>
        
        <div className="relative group">
          <button 
            onClick={handleCopy}
            className="absolute right-4 top-4 bg-slate-800/80 p-2 rounded-lg hover:bg-slate-700 transition-all z-10"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
          </button>
          <pre className="bg-slate-950 p-6 rounded-2xl overflow-x-auto text-xs font-mono leading-relaxed text-emerald-400/90 border border-white/5 shadow-2xl">
            <code>{code}</code>
          </pre>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="glass-card p-6 rounded-2xl">
           <h4 className="text-white font-bold text-sm mb-2">1. Library Setup</h4>
           <p className="text-xs text-slate-500">Install the "ArduinoJson" library via the Library Manager.</p>
         </div>
         <div className="glass-card p-6 rounded-2xl">
           <h4 className="text-white font-bold text-sm mb-2">2. Hardware Wiring</h4>
           <p className="text-xs text-slate-500">Connect your Gas Sensor (MQ-135, SGP30, or PMS5003) to ADC pins.</p>
         </div>
         <div className="glass-card p-6 rounded-2xl">
           <h4 className="text-white font-bold text-sm mb-2">3. Baud Rate</h4>
           <p className="text-xs text-slate-500">The app requires exactly 115,200 baud for communication.</p>
         </div>
      </div>
    </div>
  );
};

export default CodeSnippet;
