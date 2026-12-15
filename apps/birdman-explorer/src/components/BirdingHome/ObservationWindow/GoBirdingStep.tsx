import { Button } from '@birdman/shared-ui';
import type { User, Location } from '@birdman/shared-types';

interface GoBirdingStepProps {
  goToStep: (step: number) => void;
  currentLocation: Location;
  currentDate: Date;
  activeJournalId: string;
  user: User;
}

const GoBirdingStep = ({ goToStep, currentLocation, currentDate, activeJournalId, user }: GoBirdingStepProps) => {
  if (!currentLocation || !currentDate || !activeJournalId || !user) {
    return null;
  }
  return (
    <div>
      Go Birding Content
      <div>
        Location: {currentLocation.name}
      </div>
      <div>
        Date: {currentDate.toDateString()}
      </div>
      <div>
        Journal ID: {activeJournalId}
      </div>
      <div>
        User: {user.displayName}
      </div>
      <Button onClick={() => goToStep(2)}>Look for Birds</Button>
    </div>
  );
};

export default GoBirdingStep;