import { useId } from 'react';
import styled from 'styled-components';
import type { ProjectMeta } from '../content/schema';

const Canvas = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
  color: var(--art-line);
`;
export function HeroArtwork() {
  const id = useId().replace(/:/g, '');
  return (
    <Canvas viewBox="0 0 460 500" fill="none" aria-hidden="true">
      <defs>
        <pattern id={`${id}-grid`} width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0V30" stroke="currentColor" strokeWidth=".5" opacity=".2" />
        </pattern>
        <clipPath id={`${id}-orb`}>
          <circle cx="232" cy="250" r="155" />
        </clipPath>
      </defs>
      <path d="M63 474V191C63 96 140 20 235 20s172 76 172 171v283H63Z" fill="var(--art-paper)" />
      <path d="M63 474V191C63 96 140 20 235 20s172 76 172 171v283H63Z" fill={`url(#${id}-grid)`} />
      <path d="M21 427H439M21 454H439" stroke="currentColor" strokeWidth=".6" opacity=".4" />
      <g clipPath={`url(#${id}-orb)`} stroke="currentColor" strokeWidth="1.15">
        <circle cx="232" cy="250" r="154" fill="var(--background)" />
        <ellipse cx="232" cy="250" rx="102" ry="155" />
        <ellipse cx="232" cy="250" rx="42" ry="155" />
        <ellipse cx="232" cy="250" rx="155" ry="104" />
        <ellipse cx="232" cy="250" rx="155" ry="44" />
        <path d="M77 250H387M232 95V405" />
      </g>
      <ellipse
        cx="231"
        cy="251"
        rx="213"
        ry="65"
        transform="rotate(-34 231 251)"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="393" cy="142" r="17" fill="currentColor" />
      <circle cx="93" cy="360" r="6" fill="var(--text)" />
      <path
        d="M346 53V77M334 65H358M66 111V129M57 120H75"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M365 391C365 366 382 355 395 350c-1 22-8 39-30 41Zm0 0c-21-4-29-18-29-37 19 5 29 17 29 37Z"
        fill="currentColor"
        opacity=".8"
      />
      <path d="M365 391v36" stroke="currentColor" />
    </Canvas>
  );
}
export function ProjectArtwork({
  art,
  className,
}: {
  art: ProjectMeta['art'];
  className?: string;
}) {
  return (
    <Canvas className={className} viewBox="0 0 600 360" fill="none" aria-hidden="true">
      <path d="M0 0H600V360H0Z" fill="var(--art-paper)" />
      <g stroke="currentColor" strokeWidth="1.2" opacity=".2">
        <path d="M0 90H600M0 180H600M0 270H600M150 0V360M300 0V360M450 0V360" />
      </g>
      {art === 'manada' && (
        <g transform="translate(300 181)">
          <circle r="125" stroke="currentColor" opacity=".45" />
          <circle r="95" stroke="currentColor" opacity=".25" />
          <g fill="currentColor">
            <ellipse cx="-64" cy="-37" rx="22" ry="30" transform="rotate(-28 -64 -37)" />
            <ellipse cx="-24" cy="-70" rx="21" ry="29" transform="rotate(-8 -24 -70)" />
            <ellipse cx="24" cy="-70" rx="21" ry="29" transform="rotate(8 24 -70)" />
            <ellipse cx="64" cy="-37" rx="22" ry="30" transform="rotate(28 64 -37)" />
            <path d="M0-31C-25-31-29-3-53 19c-23 22-14 54 10 54 20 0 26-12 43-12s23 12 43 12c24 0 33-32 10-54C29-3 25-31 0-31Z" />
          </g>
          <circle cx="112" cy="-104" r="7" fill="var(--text)" />
          <path d="M-150 113H150" stroke="currentColor" opacity=".5" />
        </g>
      )}
      {art === 'slot' && (
        <g transform="translate(190 72)" stroke="currentColor" strokeWidth="2">
          <rect width="220" height="220" rx="12" fill="var(--background)" />
          <path d="M0 54H220M51-12V12M169-12V12" />
          <g fill="currentColor">
            <rect x="30" y="83" width="36" height="36" rx="5" opacity=".3" />
            <rect x="92" y="83" width="36" height="36" rx="5" />
            <rect x="154" y="83" width="36" height="36" rx="5" opacity=".3" />
            <rect x="30" y="145" width="36" height="36" rx="5" />
            <rect x="92" y="145" width="36" height="36" rx="5" opacity=".3" />
            <rect x="154" y="145" width="36" height="36" rx="5" opacity=".3" />
          </g>
          <circle cx="231" cy="211" r="38" fill="var(--background)" />
          <path d="m215 211 11 11 20-23" strokeWidth="3" />
        </g>
      )}
      {art === 'minilove' && (
        <g transform="translate(300 180)">
          <circle r="116" stroke="currentColor" opacity=".4" />
          <path
            d="M0 75C-118 9-100-62-53-62-21-62-5-38 0-27c5-11 21-35 53-35 47 0 65 71-53 137Z"
            fill="currentColor"
            opacity=".8"
          />
          <g stroke="currentColor" strokeWidth="2">
            <path d="M-146-55l-12-10m300 21 15-5M-94 107l-9 15M99 95l10 12M0-140v-16" />
          </g>
        </g>
      )}
      {art === 'mortgage' && (
        <g stroke="currentColor" strokeWidth="2">
          <path d="m177 169 123-96 123 96M206 148v139h188V148" />
          <path d="M275 287v-77h50v77" fill="currentColor" opacity=".4" />
          <path d="M151 300H449" />
          <circle cx="400" cy="97" r="34" fill="var(--background)" />
          <path d="M383 103h10V92h10V79h10" />
        </g>
      )}
      {art === 'infra' && (
        <g stroke="currentColor" strokeWidth="2" transform="translate(195 70)">
          {[0, 76, 152].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <rect width="210" height="58" rx="8" fill="var(--background)" />
              <circle cx="27" cy="29" r="5" fill="currentColor" />
              <path d="M53 29H109M150 24v10M165 24v10M180 24v10" />
            </g>
          ))}
          <path d="M105 210v30m-50 0h100" />
        </g>
      )}
      {art === 'ecosystem' && (
        <g stroke="currentColor" strokeWidth="1.6">
          <path d="m300 180-140-82m140 82 140-82M300 180v110" strokeDasharray="6 6" />
          <circle cx="300" cy="180" r="47" fill="var(--background)" />
          <circle cx="160" cy="98" r="33" fill="var(--background)" />
          <circle cx="440" cy="98" r="33" fill="var(--background)" />
          <circle cx="300" cy="290" r="25" fill="var(--background)" />
          <circle cx="300" cy="172" r="10" />
          <path d="M283 199c0-20 34-20 34 0" />
          <path d="M146 98h28m-14-14v28M426 98h28m-14-14v28M289 290h22" />
        </g>
      )}
    </Canvas>
  );
}
