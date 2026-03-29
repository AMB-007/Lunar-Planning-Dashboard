import { useMemo } from "react";

function getIllumination(phase) {
  return (1 - Math.cos((phase * Math.PI) / 180)) / 2;
}

function buildMoonStyles(size) {
  return {
    shell: {
      width: size,
      height: size,
      borderColor: "rgba(255, 255, 255, 0.08)",
      boxShadow: `0 10px ${size * 0.22}px rgba(0, 0, 0, 0.24), 0 0 ${size * 0.18}px var(--accent-soft)`,
      background:
        "linear-gradient(145deg, rgba(248, 249, 252, 0.98) 0%, rgba(223, 228, 236, 0.97) 52%, rgba(120, 130, 147, 0.92) 100%)",
    },
    texture: {
      background:
        "radial-gradient(circle at 28% 28%, rgba(255, 255, 255, 0.34) 0%, transparent 38%), radial-gradient(circle at 68% 72%, rgba(0, 0, 0, 0.16) 0%, transparent 32%), radial-gradient(circle at 48% 42%, rgba(145, 154, 176, 0.18) 0%, transparent 55%)",
    },
    rim: {
      boxShadow: `inset ${size * 0.05}px ${size * 0.03}px ${size * 0.12}px rgba(255, 255, 255, 0.2), inset -${size * 0.07}px -${size * 0.06}px ${size * 0.18}px rgba(0, 0, 0, 0.24)`,
    },
  };
}

function Crater({ top, left, size, opacity }) {
  return (
    <div
      className="absolute rounded-full"
      style={{
        top,
        left,
        width: size,
        height: size,
        opacity,
        background:
          "linear-gradient(145deg, rgba(121, 130, 145, 0.3), rgba(71, 80, 96, 0.12))",
      }}
    />
  );
}

export function MoonVisual({ phase, size = 200 }) {
  const illumination = useMemo(() => getIllumination(phase), [phase]);
  const isWaxing = phase < 180;
  const shadowWidth = `${Math.max(0, 1 - illumination) * 100}%`;
  const styles = useMemo(() => buildMoonStyles(size), [size]);

  return (
    <div
      className="relative overflow-hidden rounded-full border border-white/10"
      style={styles.shell}
    >
      <div className="absolute inset-0" style={styles.texture} />

      <div
        className={`absolute top-0 h-full rounded-full transition-all duration-500 ${
          isWaxing ? "left-0" : "right-0"
        }`}
        style={{
          width: shadowWidth,
          background:
            "linear-gradient(90deg, rgba(5, 10, 20, 0.96), rgba(5, 10, 20, 0.72))",
          filter: "blur(1.2px)",
        }}
      />

      <div className="absolute inset-0 overflow-hidden rounded-full">
        <Crater top="18%" left="24%" size="14%" opacity={0.34} />
        <Crater top="44%" left="56%" size="19%" opacity={0.28} />
        <Crater top="64%" left="30%" size="11%" opacity={0.3} />
        <Crater top="30%" left="62%" size="9%" opacity={0.26} />
        <Crater top="54%" left="24%" size="7%" opacity={0.24} />
        <Crater top="70%" left="56%" size="9%" opacity={0.22} />
      </div>

      <div className="absolute inset-0 rounded-full" style={styles.rim} />
    </div>
  );
}

export function MiniMoon({ phase, size = 40 }) {
  const illumination = getIllumination(phase);
  const isWaxing = phase < 180;
  const shadowWidth = `${Math.max(0, 1 - illumination) * 100}%`;

  return (
    <div
      className="relative overflow-hidden rounded-full border border-white/10"
      style={{
        width: size,
        height: size,
        borderColor: "rgba(255, 255, 255, 0.08)",
        background:
          "linear-gradient(145deg, rgba(240, 244, 249, 0.98) 0%, rgba(199, 208, 221, 0.94) 55%, rgba(113, 123, 141, 0.9) 100%)",
        boxShadow: `0 8px ${size * 0.22}px rgba(0, 0, 0, 0.18), 0 0 ${size * 0.22}px var(--accent-soft)`,
      }}
    >
      <div
        className={`absolute top-0 h-full rounded-full transition-all duration-300 ${
          isWaxing ? "left-0" : "right-0"
        }`}
        style={{
          width: shadowWidth,
          background:
            "linear-gradient(90deg, rgba(4, 8, 20, 0.94), rgba(4, 8, 20, 0.68))",
        }}
      />

      <div className="absolute inset-0 rounded-full">
        <Crater top="28%" left="38%" size="18%" opacity={0.26} />
        <Crater top="58%" left="28%" size="14%" opacity={0.2} />
      </div>
    </div>
  );
}
