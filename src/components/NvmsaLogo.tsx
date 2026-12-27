import React from 'react';

interface NvmsaLogoProps {
  heightClass?: string;
  className?: string;
}

/**
 * Displays the attached MedSIN-NVMSA logo cropped cleanly to its visible artwork
 * (source PNG 3547x2281 has generous surrounding whitespace).
 */
export const NvmsaLogo: React.FC<NvmsaLogoProps> = ({
  heightClass = 'h-9 sm:h-11',
  className = '',
}) => {
  return (
    <div
      dir="ltr"
      className={`relative inline-block shrink-0 overflow-hidden aspect-[1.766/1] ${heightClass} ${className}`}
    >
      <img
        src="/assets/aistudio/erArtboard_1_1__c618a81c.png"
        alt="MedSIN-NVMSA — Nile Valley University Medical Students' Association"
        draggable={false}
        style={{
          position: 'absolute',
          width: '163.3%',
          height: '185.4%',
          maxWidth: 'none',
          left: '-31.8%',
          top: '-38.2%',
          objectFit: 'fill',
        }}
      />
    </div>
  );
};
