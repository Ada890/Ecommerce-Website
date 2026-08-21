import React, { useState } from 'react';
import { FaTshirt, FaFlag, FaGift, FaBoxOpen, FaLeaf } from "react-icons/fa";
import {PiPantsFill, PiTowelBold} from "react-icons/pi";
import {GiHoneyJar, GiPillow, GiSleevelessJacket, GiTowel} from "react-icons/gi";
import {TbBedFilled, TbLaurelWreath, TbMatchstick} from "react-icons/tb";
import {FaMosquitoNet, FaRug} from "react-icons/fa6";
import {IoCarSport} from "react-icons/io5";
import {BiSolidBlanket} from "react-icons/bi";

export type IconProps = {
    className?: string;
    size?: number | string; // badge diameter (px or css unit)
    title?: string;
    bg?: string;
};

/**
 * Badge wrapper: consistent circle, shadow, hover scale.
 * Defaults to 72px (big). Uses internal hover state for a subtle scale.
 */
const Badge: React.FC<{ size?: number | string; bg?: string; className?: string; title?: string; children: React.ReactNode }> = ({
                                                                                                                                     size = 72,
                                                                                                                                     bg = '#2563EB',
                                                                                                                                     className,
                                                                                                                                     title,
                                                                                                                                     children,
                                                                                                                                 }) => {
    const [hover, setHover] = useState(false);
    const px = typeof size === 'number' ? `${size}px` : size;
    return (
        <div
            className={className}
            role={title ? 'img' : 'presentation'}
            aria-label={title}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
                width: px,
                height: px,
                minWidth: px,
                minHeight: px,
                borderRadius: 9999,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: bg,
                boxShadow: hover ? '0 12px 30px rgba(16,24,40,0.18)' : '0 8px 22px rgba(16,24,40,0.12)',
                transform: hover ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform 180ms ease, box-shadow 180ms ease',
                cursor: 'pointer',
            }}
        >
            {/* keep an svg viewport so existing layout sizing remains similar */}
            <svg viewBox="0 0 24 24" width="56%" height="56%" fill="none" aria-hidden={!title}>
                {children}
            </svg>
        </div>
    );
};

/* ---------- react-icons-based pictograms (white) ---------- */
/* I'm using a small set of commonly-available FontAwesome icons as defaults.
   Swap any of these for a more appropriate react-icon later. */

const ShirtPict = () => <FaTshirt size={24} color="white" />;
const JacketPict = () => <GiSleevelessJacket  size={24} color="white" />; // reuse tshirt for now
const PantsPict = () => <PiPantsFill size={24} color="white" />;
const TowelPict = () => <GiTowel size={24} color="white" />;

const BedsheetPict = () => <TbBedFilled size={24} color="white" />;
const FlagPict = () => <FaFlag size={24} color="white" />;
const PillowPict = () => <GiPillow size={24} color="white" />;
const FloorMatPict = () => <FaRug size={24} color="white" />;
const HoneyPict = () => <GiHoneyJar size={24} color="white" />;
const CarSeatPict = () => <IoCarSport size={24} color="white" />;
const MosquitoNetPict = () => <FaMosquitoNet size={24} color="white" />;
const IncensePict = () => <FaLeaf size={24} color="white" />;
const ShawlPict = () => <FaTshirt size={24} color="white" />;
const JarPict = () => <FaBoxOpen size={24} color="white" />;
const BlanketPict = () => <BiSolidBlanket size={24} color="white" />;
const MatPict = () => <FaRug size={24} color="white" />;
const HaarPict = () => <TbLaurelWreath size={24} color="white" />;
const HandkerchiefPict = () => <PiTowelBold size={24} color="white" />;
const BagPict = () => <FaBoxOpen size={24} color="white" />;
const GiftPict = () => <FaGift size={24} color="white" />;
const EssentialsPict = () => <FaBoxOpen size={24} color="white" />;
const SandalwoodPict = () => <TbMatchstick size={24} color="white" />;

/* Fabrics pictograms (defaults) */
const ClothRect = () => <FaBoxOpen size={24} color="white" />;
const CottonPict = () => <FaLeaf size={24} color="white" />;
const WoolPict = () => <FaBoxOpen size={24} color="white" />;

/* ---------- exported icon components (badge + pictogram) ---------- */

export const ShirtIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#0EA5E9" title={title}><ShirtPict /></Badge>;
export const PantsIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#7C3AED" title={title}><PantsPict /></Badge>;
export const KurtaIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#06B6D4" title={title}><ShirtPict /></Badge>;
export const TowelIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F97316" title={title}><TowelPict /></Badge>;
export const BedsheetIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#EF4444" title={title}><BedsheetPict /></Badge>;
export const NehruIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#0EA5E9" title={title}><JacketPict /></Badge>;
export const FlagIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#10B981" title={title}><FlagPict /></Badge>;
export const PillowIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F59E0B" title={title}><PillowPict /></Badge>;
export const FloorMatIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F43F5E" title={title}><FloorMatPict /></Badge>;
export const HoneyIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F59E0B" title={title}><HoneyPict /></Badge>;
export const CarSeatIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#3B82F6" title={title}><CarSeatPict /></Badge>;
export const MosquitoNetIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#06B6D4" title={title}><MosquitoNetPict /></Badge>;
export const AgarbattiIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#9CA3AF" title={title}><IncensePict /></Badge>;
export const SolapuriIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#8B5CF6" title={title}><ShawlPict /></Badge>;
export const ShawlIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F97316" title={title}><ShawlPict /></Badge>;
export const JamkhanaIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#10B981" title={title}><JarPict /></Badge>;
export const BlanketIconComp: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#EF4444" title={title}><BlanketPict /></Badge>;
export const MatsIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F97316" title={title}><MatPict /></Badge>;
export const SammanShawlIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#7C3AED" title={title}><ShawlPict /></Badge>;
export const HaarIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F43F5E" title={title}><HaarPict /></Badge>;
export const HandkerchiefIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#06B6D4" title={title}><HandkerchiefPict /></Badge>;
export const AngvastramIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#0EA5E9" title={title}><ShawlPict /></Badge>;
export const HandbagIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F59E0B" title={title}><BagPict /></Badge>;
export const GiftPackIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#10B981" title={title}><GiftPict /></Badge>;
export const EssentialsIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#7C3AED" title={title}><EssentialsPict /></Badge>;
export const SandalwoodIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#D97706" title={title}><SandalwoodPict /></Badge>;

/* Fabrics */
export const KhadiIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#0EA5E9" title={title}><ClothRect /></Badge>;
export const LinenIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#7C3AED" title={title}><ClothRect /></Badge>;
export const SilkIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F59E0B" title={title}><ClothRect /></Badge>;
export const CottonIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#10B981" title={title}><CottonPict /></Badge>;
export const WoolIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#F43F5E" title={title}><WoolPict /></Badge>;
export const PolyesterIcon: React.FC<IconProps> = ({ size = 72, title }) => <Badge size={size} bg="#3B82F6" title={title}><ClothRect /></Badge>;

/* ---------- iconsMap: maps category keys from your lists to components ---------- */
export const iconsMap: Record<string, React.FC<IconProps>> = {
    // products (keys match your array earlier)
    'shirts': ShirtIcon,
    'pant': PantsIcon,
    'pants': PantsIcon,
    'kurta': KurtaIcon,
    'dhoti': PantsIcon,
    'lungi': PantsIcon,
    'towel': TowelIcon,
    'bedsheet': BedsheetIcon,
    'nehru-jacket': NehruIcon,
    'national-flag': FlagIcon,
    'pillow-cover': PillowIcon,
    'floor-mats': FloorMatIcon,
    'honey': HoneyIcon,
    'car-seater-set': CarSeatIcon,
    'mosquito-net': MosquitoNetIcon,
    'agarbatti': AgarbattiIcon,
    'solapuri-chadar': SolapuriIcon,
    'shawl': ShawlIcon,
    'jamkhana': JamkhanaIcon,
    'blanket': BlanketIconComp,
    'mats': MatsIcon,
    'samman-shawl': SammanShawlIcon,
    'haar': HaarIcon,
    'handkerchief': HandkerchiefIcon,
    'angvastram': AngvastramIcon,
    'handbags': HandbagIcon,
    'gift-pack': GiftPackIcon,
    'essentials': EssentialsIcon,
    'sandalwood': SandalwoodIcon,
    // fabrics
    'khadi': KhadiIcon,
    'lenin': LinenIcon,
    'linen': LinenIcon,
    'silk': SilkIcon,
    'cotton': CottonIcon,
    'wool': WoolIcon,
    'Polyester': PolyesterIcon,
    'polyester': PolyesterIcon,
};

/* ProductIcon resolver: use category -> mapping, fallback to a simple badge */
const FallbackIcon: React.FC<IconProps> = props => (
    <Badge {...props} title={props.title}>
        <FaBoxOpen size={24} color="white" />
    </Badge>
);

export const ProductIcon: React.FC<{
    category?: string;
    size?: number | string;
    className?: string;
    title?: string;
    overrides?: Record<string, React.FC<IconProps>>;
}> = ({ category = '', size = 72, className, title, overrides }) => {
    const key = (category || '').trim();
    const Comp = (overrides && overrides[key]) ?? iconsMap[key] ?? FallbackIcon;
    return <Comp size={size} className={className} title={title ?? category} />;
};
