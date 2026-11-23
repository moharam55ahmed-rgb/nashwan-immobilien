import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ArrowRight } from "lucide-react";

export function ContactSection() {
  return (
    <section id="contact" className="py-24 px-4 md:px-8 max-w-[1392px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Office Details */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
            Get In Touch
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Visit Us in Hockenheim.
          </h2>
          <p className="text-base text-[#626262] leading-relaxed max-w-lg">
            Our team is at your disposal for confidential personal consultations, market evaluations, and property portfolio management.
          </p>

          {/* Details List */}
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-center gap-4 text-sm text-[#1C1C1C]">
              <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <MapPin size={18} />
              </div>
              <div>
                <div className="font-bold">Office Address</div>
                <div className="text-[#626262] text-xs">Hinter Den Bergen 14A, 68766 Hockenheim</div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-[#1C1C1C]">
              <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <Phone size={18} />
              </div>
              <div>
                <div className="font-bold">Phone</div>
                <div className="text-[#626262] text-xs">+49 176 63262176</div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-[#1C1C1C]">
              <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <Mail size={18} />
              </div>
              <div>
                <div className="font-bold">Email</div>
                <div className="text-[#626262] text-xs">info@nashwan-immobilien.de</div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-[#1C1C1C]">
              <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <Clock size={18} />
              </div>
              <div>
                <div className="font-bold">Opening Hours</div>
                <div className="text-[#626262] text-xs">Monday – Friday: 09:00 – 18:00 (Weekends by appointment)</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <a
              href="mailto:info@nashwan-immobilien.de"
              className="bg-[#D10101] hover:bg-[#B50000] text-white px-8 py-3.5 rounded-full font-bold text-sm transition-all shadow-md active:scale-95"
            >
              Contact Us
            </a>
            <a
              href="https://maps.google.com/?q=Hinter+Den+Bergen+14A+68766+Hockenheim"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white text-[#1C1C1C] px-8 py-3.5 rounded-full font-bold text-sm transition-all active:scale-95"
            >
              Get Directions
            </a>
          </div>
        </div>

        {/* Right Column: Styled Map Display */}
        <div className="lg:col-span-6 relative h-[440px] sm:h-[480px] rounded-[32px] overflow-hidden border border-[#E5E3E0] shadow-lg bg-[#EFEFEF]">
          {/* Map Background visual */}
          <iframe
            title="Nashwan & Partner Immobilien Office Map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2603.2384798157793!2d8.544574976903746!3d49.324208271398864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4797c6d66e744ec1%3A0x6b772413e11f774!2sHinter%20den%20Bergen%2014A%2C%2068766%20Hockenheim%2C%20Germany!5e0!3m2!1sen!2sde!4v1711200000000!5m2!1sen!2sde"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full grayscale contrast-125 opacity-90"
          />

          {/* Floating Address Badge on Map */}
          <div className="absolute top-6 left-6 right-6 sm:right-auto sm:max-w-xs bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-white/60 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#D10101] text-white flex items-center justify-center shrink-0">
                <MapPin size={16} />
              </div>
              <div>
                <div className="font-bold text-sm text-[#1C1C1C]">Nashwan & Partner</div>
                <div className="text-xs text-[#626262] mt-0.5">Hinter Den Bergen 14A, 68766 Hockenheim</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
