import type { CSSProperties } from "react";
import type { TeamUniform } from "@/services/team-identity-service";
import styles from "./team-uniform-preview.module.css";

export type UniformPreviewProps = {
  name: string;
  nickname: string;
  uniform: TeamUniform;
};

export function TeamUniformPreview({ name, nickname, uniform }: UniformPreviewProps) {
  const { primary, secondary1, secondary2, lettering } = uniform.colors;
  const style = {
    "--body-color": primary,
    "--trim": secondary1,
    "--piping": secondary2,
    "--lettering": lettering,
  } as CSSProperties;

  return (
    <div className={styles.uniform} style={style} role="img" aria-label={`${name} ${uniform.edition} uniform color preview, number 00`}>
      <div className={styles.jersey}>
        <div className={styles.collar} />
        <span className={styles.nickname}>{nickname}</span>
        <span className={styles.number}>00</span>
      </div>
      <div className={styles.shorts} />
    </div>
  );
}
