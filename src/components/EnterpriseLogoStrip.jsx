const clientLogos = [
  { id: 'mastercard', name: 'Mastercard', src: '/logos/mastercard.svg' },
  { id: 'bp', name: 'bp', src: '/logos/bp.svg' },
  { id: 'hdfc', name: 'HDFC Bank', src: '/logos/hdfc.svg' },
  { id: 'capgemini', name: 'Capgemini', src: '/logos/capgemini.svg' },
  { id: 'clifford-chance', name: 'Clifford Chance', src: '/logos/clifford-chance.svg' },
  { id: 'microsoft', name: 'Microsoft', src: '/logos/microsoft.svg' },
  { id: 'vmware', name: 'VMware', src: '/logos/vmware.svg' },
  { id: 'tomtom', name: 'TomTom', src: '/logos/tomtom.svg' },
  { id: 'jpmorgan', name: 'J.P. Morgan', src: '/logos/jpmorgan.svg' },
  { id: 'nvidia', name: 'NVIDIA', src: '/logos/nvidia.svg' },
  { id: 'amex', name: 'American Express', src: '/logos/amex.svg' },
  { id: 'cisco', name: 'Cisco', src: '/logos/cisco.svg' },
]

function LogoGroup({ isDuplicate = false }) {
  return (
    <div
      aria-hidden={isDuplicate ? 'true' : undefined}
      className={`logo-marquee-group ${isDuplicate ? 'logo-marquee-duplicate' : ''}`}
    >
      {clientLogos.map((logo) => (
        <div
          key={`${isDuplicate ? 'dup' : 'main'}-${logo.id}`}
          className="flex shrink-0 items-center justify-center"
        >
          <img
            src={logo.src}
            alt={isDuplicate ? '' : logo.name}
            className="block h-auto max-h-[28px] w-auto max-w-[150px] select-none object-contain md:max-h-[40px]"
            draggable="false"
          />
        </div>
      ))}
    </div>
  )
}

export function EnterpriseLogoStrip() {
  return (
    <div className="logo-marquee" role="region" aria-label="Client organisations">
      <div className="logo-marquee-track">
        <LogoGroup />
        <LogoGroup isDuplicate />
      </div>
    </div>
  )
}
