import { Button } from '@birdman/shared-ui';

interface IdentifyBirdStepProps {
  goToStep: (step: number) => void;
}

const IdentifyBirdStep = ({ goToStep }: IdentifyBirdStepProps) => {
  return (
    <div>
      <div><Button variant="textButton" onClick={() => goToStep(3)}>Back</Button></div>
      <Button onClick={() => goToStep(5)}>Record Observation</Button>
    </div>
  );
};

export default IdentifyBirdStep;