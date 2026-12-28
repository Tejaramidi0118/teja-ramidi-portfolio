import { EnergyStream } from './EnergyStream';

interface TimelineBranchProps {
  points: [number, number, number][];
  highlighted?: boolean;
  progress?: number;
}

export function TimelineBranch({
  points,
  highlighted = false,
  progress = 1,
}: TimelineBranchProps) {
  return (
    <EnergyStream
      points={points}
      colorA={highlighted ? '#A3FF85' : '#087443'}
      colorB={highlighted ? '#D8FFC9' : '#36D67A'}
      radius={highlighted ? 0.042 : 0.028}
      filamentOffsets={[
        [0, 0, 0],
        [0.04, -0.03, 0],
      ]}
      progress={progress}
    />
  );
}
