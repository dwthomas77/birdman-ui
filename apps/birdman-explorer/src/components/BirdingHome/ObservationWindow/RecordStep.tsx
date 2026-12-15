import { Button } from '@birdman/shared-ui';

interface RecordStepProps {
  goToStep: (step: number) => void;
}

const RecordStep = ({ goToStep }: RecordStepProps) => {
  return (
    <div>
      Record Content
      <Button onClick={() => goToStep(1)}>Next</Button>
    </div>
  );
};

export default RecordStep;