import React from 'react';
import Svg, { G, Path, Defs, ClipPath, Rect, Circle } from '../../theme/themedSvg';

/**
 * Componentes SVG fiéis aos assets baixados do Figma MCP em src/assets/icons/*.svg.
 * Blindados para compatibilidade 100% nativa no Android e iOS com react-native-svg.
 */

export const CalendarIcon: React.FC<{ color?: string }> = ({ color = '#1B5E20' }) => (
  <Svg width={12} height={14} viewBox="0 0 12 13.3333" fill="none">
    <G id="Container">
      <Path
        id="Icon"
        d="M1.33333 13.3333C0.966667 13.3333 0.652778 13.2028 0.391667 12.9417C0.130556 12.6806 0 12.3667 0 12V2.66667C0 2.3 0.130556 1.98611 0.391667 1.725C0.652778 1.46389 0.966667 1.33333 1.33333 1.33333H2V0H3.33333V1.33333H8.66667V0H10V1.33333H10.6667C11.0333 1.33333 11.3472 1.46389 11.6083 1.725C11.8694 1.98611 12 2.3 12 2.66667V12C12 12.3667 11.8694 12.6806 11.6083 12.9417C11.3472 13.2028 11.0333 13.3333 10.6667 13.3333H1.33333ZM1.33333 12H10.6667V5.33333H1.33333V12ZM1.33333 4H10.6667V2.66667H1.33333V4Z"
        fill={color}
      />
    </G>
  </Svg>
);

export const SolNascendoIcon: React.FC<{ color?: string }> = ({ color = '#FFFFFF' }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <G id="Sol nascendo">
      <Path
        id="Vector"
        d="M2.5 14.1667H17.5M4.16667 17.5H15.8333M5.83333 14.1667C5.83333 13.0616 6.27232 12.0018 7.05372 11.2204C7.83512 10.439 8.89493 10 10 10C11.1051 10 12.1649 10.439 12.9463 11.2204C13.7277 12.0018 14.1667 13.0616 14.1667 14.1667M10 2.5V5M3.5 6.83333L5.25 8.58333M16.5 6.83333L14.75 8.58333M1.66667 10.8333H3.33333M16.6667 10.8333H18.3333"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const SolIcon: React.FC<{ color?: string }> = ({ color = '#131E17' }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <G id="Sol" clipPath="url(#clip0_0_34)">
      <Path
        id="Vector"
        d="M13.3333 10C13.3333 11.8409 11.8409 13.3333 10 13.3333C8.15905 13.3333 6.66667 11.8409 6.66667 10C6.66667 8.15905 8.15905 6.66667 10 6.66667C11.8409 6.66667 13.3333 8.15905 13.3333 10Z"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
      <Path
        id="Vector_2"
        d="M10 1.66667V3.33333M10 16.6667V18.3333M1.66667 10H3.33333M16.6667 10H18.3333M4.10833 4.10833L5.29167 5.29167M14.7083 14.7083L15.8917 15.8917M4.10833 15.8917L5.29167 14.7083M14.7083 5.29167L15.8917 4.10833"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
    <Defs>
      <ClipPath id="clip0_0_34">
        <Rect width={20} height={20} fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);

export const LuaIcon: React.FC<{ color?: string }> = ({ color = '#131E17' }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <G id="Lua">
      <Path
        id="Vector"
        d="M17.4167 10.9167C16.29 11.0507 15.1477 10.9273 14.0757 10.5559C13.0036 10.1845 12.0298 9.57472 11.2275 8.77246C10.4253 7.97021 9.81549 6.99639 9.44408 5.92434C9.07268 4.8523 8.94933 3.70995 9.08333 2.58333C7.68537 2.74961 6.36242 3.306 5.26583 4.18886C4.16924 5.07172 3.34327 6.2454 2.88241 7.57566C2.42155 8.90591 2.3444 10.339 2.65979 11.7111C2.97519 13.0831 3.67038 14.3387 4.66586 15.3341C5.66134 16.3296 6.91691 17.0248 8.28895 17.3402C9.66099 17.6556 11.0941 17.5785 12.4243 17.1176C13.7546 16.6567 14.9283 15.8308 15.8111 14.7342C16.694 13.6376 17.2504 12.3146 17.4167 10.9167Z"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const CheckIcon: React.FC<{ color?: string }> = ({ color = '#FFFFFF' }) => (
  <Svg width={18} height={13} viewBox="0 0 18 13" fill="none">
    <G id="Container">
      <Path
        id="Icon"
        d="M1 6.5L6.5 12L17 1"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const MaisIcon: React.FC<{ color?: string }> = ({ color = '#FFFFFF' }) => (
  <Svg width={28} height={28} viewBox="0 0 28 28" fill="none">
    <G id="Mais">
      <Path
        id="Vector"
        d="M14 5V23M5 14H23"
        strokeWidth={2.5}
        strokeLinecap="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const NavInicioIcon: React.FC<{ color?: string }> = ({ color = '#A0F399' }) => (
  <Svg width={16} height={18} viewBox="0 0 16 18" fill="none">
    <G id="Container">
      <Path
        id="Icon"
        d="M2 16H5V10H11V16H14V7L8 2.5L2 7V16ZM0 18V6L8 0L16 6V18H9V12H7V18H0Z"
        fill={color}
      />
    </G>
  </Svg>
);

export const NavRemediosIcon: React.FC<{ color?: string }> = ({ color = '#EAF7EC' }) => (
  <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
    <G id="Container">
      <Path
        id="Icon"
        d="M5.625 18C4.05833 18 2.72917 17.4542 1.6375 16.3625C0.545833 15.2708 0 13.9417 0 12.375C0 11.625 0.141667 10.9083 0.425 10.225C0.708333 9.54167 1.11667 8.93333 1.65 8.4L8.4 1.65C8.93333 1.11667 9.54167 0.708333 10.225 0.425C10.9083 0.141667 11.625 0 12.375 0C13.9417 0 15.2708 0.545833 16.3625 1.6375C17.4542 2.72917 18 4.05833 18 5.625C18 6.375 17.8583 7.09167 17.575 7.775C17.2917 8.45833 16.8833 9.06667 16.35 9.6L9.6 16.35C9.06667 16.8833 8.45833 17.2917 7.775 17.575C7.09167 17.8583 6.375 18 5.625 18ZM12.275 10.85L14.95 8.2C15.2833 7.86667 15.5417 7.475 15.725 7.025C15.9083 6.575 16 6.10833 16 5.625C16 4.625 15.6458 3.77083 14.9375 3.0625C14.2292 2.35417 13.375 2 12.375 2C11.8917 2 11.425 2.09167 10.975 2.275C10.525 2.45833 10.1333 2.71667 9.8 3.05L7.15 5.725L12.275 10.85ZM5.625 16C6.10833 16 6.575 15.9083 7.025 15.725C7.475 15.5417 7.86667 15.2833 8.2 14.95L10.85 12.275L5.725 7.15L3.05 9.8C2.71667 10.1333 2.45833 10.525 2.275 10.975C2.09167 11.425 2 11.8917 2 12.375C2 13.375 2.35417 14.2292 3.0625 14.9375C3.77083 15.6458 4.625 16 5.625 16Z"
        fill={color}
      />
    </G>
  </Svg>
);

export const NavHistoricoIcon: React.FC<{ color?: string }> = ({ color = '#EAF7EC' }) => (
  <Svg width={18} height={20} viewBox="0 0 18 20" fill="none">
    <G id="Container">
      <Path
        id="Icon"
        d="M2 20C1.45 20 0.979167 19.8042 0.5875 19.4125C0.195833 19.0208 0 18.55 0 18V4C0 3.45 0.195833 2.97917 0.5875 2.5875C0.979167 2.19583 1.45 2 2 2H3V0H5V2H13V0H15V2H16C16.55 2 17.0208 2.19583 17.4125 2.5875C17.8042 2.97917 18 3.45 18 4V18C18 18.55 17.8042 19.0208 17.4125 19.4125C17.0208 19.8042 16.55 20 16 20H2ZM2 18H16V8H2V18ZM2 6H16V4H2V6Z"
        fill={color}
      />
    </G>
  </Svg>
);

export const NavConfiguracoesIcon: React.FC<{ color?: string }> = ({ color = '#EAF7EC' }) => (
  <Svg width={17} height={17} viewBox="0 0 16.8676 16.8676" fill="none">
    <G id="Container">
      <Path
        id="Ícone - Engrenagem"
        d="M10.6993 13.9031L12.826 15.1202L15.1202 12.826L13.9031 10.6993L16.2676 10.0561V6.81148L13.9031 6.1683L15.1202 4.0416L12.826 1.74732L10.6993 2.96442L10.0561 0.6H6.81148L6.1683 2.96442L4.0416 1.74732L1.74732 4.0416L2.96442 6.1683L0.6 6.81148V10.0561L2.96442 10.6993L1.74732 12.826L4.0416 15.1202L6.1683 13.9031L6.81148 16.2676H10.0561L10.6993 13.9031ZM11.3138 8.43378C11.3138 10.0243 10.0243 11.3138 8.43378 11.3138C6.8432 11.3138 5.55378 10.0243 5.55378 8.43378C5.55378 6.8432 6.8432 5.55378 8.43378 5.55378C10.0243 5.55378 11.3138 6.8432 11.3138 8.43378Z"
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const SetaVoltarIcon: React.FC<{ color?: string }> = ({ color = '#1B5E20' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <G id="Seta de voltar">
      <Path
        id="Vector"
        d="M14 18L8 12L14 6M8 12H20"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const ChevronDownIcon: React.FC<{ color?: string }> = ({ color = '#1B5E20' }) => (
  <Svg width={8.16667} height={4.83333} viewBox="0 0 8.16667 4.83333" fill="none">
    <G id="Group">
      <Path
        id="Vector"
        d="M0.75 0.75L4.08333 4.08333L7.41667 0.75"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const RelogioIcon: React.FC<{ color?: string }> = ({ color = '#1B5E20' }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <G id="Ícone de horário">
      <Path
        id="Vector"
        d="M17.5 10C17.5 14.1421 14.1421 17.5 10 17.5C5.85786 17.5 2.5 14.1421 2.5 10C2.5 5.85786 5.85786 2.5 10 2.5C14.1421 2.5 17.5 5.85786 17.5 10Z"
        strokeWidth={1.41667}
        stroke={color}
      />
      <Path
        id="Vector_2"
        d="M10 5.83333V10L12.5 11.6667"
        strokeWidth={1.41667}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const RadioSelectedIcon: React.FC<{ color?: string }> = ({ color = '#1B5E20' }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <Circle
      id="Seletor circular"
      cx={10}
      cy={10}
      r={9}
      fill={color}
      strokeWidth={2}
      stroke={color}
    />
  </Svg>
);

export const RadioUnselectedIcon: React.FC<{ strokeColor?: string }> = ({
  strokeColor = '#708273',
}) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <Circle
      id="Seletor circular"
      cx={10}
      cy={10}
      r={9}
      fill="#FFFFFF"
      strokeWidth={2}
      stroke={strokeColor}
    />
  </Svg>
);

export const NotifCircleIcon: React.FC<{ fill?: string }> = ({ fill = '#C8EDCA' }) => (
  <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
    <Circle id="Confirmação circular verde-clara" cx={18} cy={18} r={18} fill={fill} />
  </Svg>
);

export const NotifCheckIcon: React.FC<{ color?: string }> = ({ color = '#1E5B23' }) => (
  <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
    <G id="Check de sucesso">
      <Path
        id="Vector"
        d="M4.58333 11L8.25 14.6667L17.4167 5.5"
        strokeWidth={2.29167}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const CameraIcon: React.FC<{ color?: string }> = ({ color = '#FFFFFF' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <G id="Câmera">
      <Path
        id="Vector"
        d="M14.5 4H9.5L7.5 7H4C3.46957 7 2.96086 7.21071 2.58579 7.58579C2.21071 7.96086 2 8.46957 2 9V19C2 19.5304 2.21071 20.0391 2.58579 20.4142C2.96086 20.7893 3.46957 21 4 21H20C20.5304 21 21.0391 20.7893 21.4142 20.4142C21.7893 20.0391 22 19.5304 22 19V9C22 8.46957 21.7893 7.96086 21.4142 7.58579C21.0391 7.21071 20.5304 7 20 7H16.5L14.5 4Z"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
      <Path
        id="Vector_2"
        d="M16 13C16 15.2091 14.2091 17 12 17C9.79086 17 8 15.2091 8 13C8 10.7909 9.79086 9 12 9C14.2091 9 16 10.7909 16 13Z"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const LapisIcon: React.FC<{ color?: string }> = ({ color = '#1B5E20' }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <G id="Lápis" clipPath="url(#clip0_0_6)">
      <Path
        id="Vector"
        d="M12.5003 4.16596L15.8339 7.49923M17.6457 5.67625C18.0863 5.23578 18.3339 4.63832 18.334 4.01532C18.3341 3.39232 18.0866 2.79481 17.6461 2.35422C17.2056 1.91364 16.6081 1.66608 15.985 1.666C15.3619 1.66592 14.7644 1.91333 14.3237 2.35381L3.20108 13.4778C3.00758 13.6707 2.86448 13.9082 2.78438 14.1694L1.68345 17.796C1.66191 17.8681 1.66028 17.9447 1.67874 18.0176C1.6972 18.0905 1.73505 18.1571 1.78829 18.2102C1.84152 18.2633 1.90815 18.3011 1.98111 18.3194C2.05406 18.3378 2.13062 18.336 2.20266 18.3144L5.83048 17.2144C6.09148 17.135 6.32901 16.9928 6.52221 16.8002L17.6457 5.67625Z"
        strokeWidth={1.8}
        strokeLinecap="round"
        stroke={color}
      />
    </G>
    <Defs>
      <ClipPath id="clip0_0_6">
        <Rect width={20} height={20} fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);

export const FecharIcon: React.FC<{ color?: string }> = ({ color = '#FFFFFF' }) => (
  <Svg width={28} height={28} viewBox="0 0 28 28" fill="none">
    <G id="Fechar">
      <Path
        id="Vector"
        d="M7 7L21 21M21 7L7 21"
        strokeWidth={2.33333}
        strokeLinecap="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const TrashIcon: React.FC<{ color?: string }> = ({ color = '#B42318' }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <G id="trash-2">
      <Path
        id="Vector"
        d="M8.33333 9.1666V14.167M11.6667 9.1666V14.167M15.8333 4.9996V16.6672C15.8333 17.1093 15.6577 17.5332 15.3452 17.8458C15.0326 18.1584 14.6087 18.334 14.1667 18.334H5.83333C5.39131 18.334 4.96738 18.1584 4.65482 17.8458C4.34226 17.5332 4.16667 17.1093 4.16667 16.6672V4.9996M2.5 4.9996H17.5M6.66667 4.9996V3.3328C6.66667 2.89074 6.84226 2.46678 7.15482 2.15419C7.46738 1.84161 7.89131 1.666 8.33333 1.666H11.6667C12.1087 1.666 12.5326 1.84161 12.8452 2.15419C13.1577 2.46678 13.3333 2.89074 13.3333 3.3328V4.9996"
        strokeWidth={1.8}
        strokeLinecap="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const ModalTrashBgIcon: React.FC<{ fill?: string }> = ({ fill = '#FEE4E2' }) => (
  <Svg width={56} height={56} viewBox="0 0 56 56" fill="none">
    <Circle id="Fundo do ícone de exclusão" cx={28} cy={28} r={28} fill={fill} />
  </Svg>
);

export const ModalTrashIcon: React.FC<{ color?: string }> = ({ color = '#B42318' }) => (
  <Svg width={32} height={32} viewBox="0 0 32 32" fill="none">
    <G id="Ícone de lixeira">
      <Path
        id="Vector"
        d="M13.3333 14.6666V22.6672M18.6667 14.6666V22.6672M25.3333 7.99938V26.6675C25.3333 27.3748 25.0524 28.0532 24.5523 28.5533C24.0522 29.0534 23.3739 29.3344 22.6667 29.3344H9.33333C8.62609 29.3344 7.94781 29.0534 7.44772 28.5533C6.94762 28.0532 6.66667 27.3748 6.66667 26.6675V7.99938M4 7.99938H28M10.6667 7.99938V5.3325C10.6667 4.6252 10.9476 3.94687 11.4477 3.44674C11.9478 2.9466 12.6261 2.66563 13.3333 2.66563H18.6667C19.3739 2.66563 20.0522 2.9466 20.5523 3.44674C21.0524 3.94687 21.3333 4.6252 21.3333 5.3325V7.99938"
        strokeWidth={2.88}
        strokeLinecap="round"
        stroke={color}
      />
    </G>
  </Svg>
);

export const NotifDeleteConfirmIcon: React.FC = () => (
  <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
    <G id="Confirmação de exclusão" clipPath="url(#clip0_0_4)">
      <Path
        id="Vector"
        d="M18 36C27.9411 36 36 27.9411 36 18C36 8.05887 27.9411 0 18 0C8.05887 0 0 8.05887 0 18C0 27.9411 8.05887 36 18 36Z"
        fill="#C8EDCA"
      />
      <Path
        id="Vector_2"
        d="M11 18L16 23L25 13"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#1E5B23"
      />
    </G>
    <Defs>
      <ClipPath id="clip0_0_4">
        <Rect width={36} height={36} fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);
