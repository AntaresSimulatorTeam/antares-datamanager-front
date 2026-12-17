/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import HomePageContent from './components/HomePageContent';
import { ProjectProvider } from '@/store/contexts/ProjectProvider.tsx';
import ProjectCreator from '@/pages/pegase/home/pinnedProjects/ProjectCreator.tsx';
import PinnedProjectCards from '@/pages/pegase/home/pinnedProjects/PinnedProjectCard.tsx';

const HomePage = () => (
  <ProjectProvider initialValue={{ pinnedProjects: [], projects: [] }}>
    <div className="flex h-screen flex-col items-center justify-between gap-[clamp(0.5rem,2vw,2rem)] p-3">
      <div className="flex h-[140px] w-full gap-3">
        <ProjectCreator />
        <PinnedProjectCards />
      </div>
      <HomePageContent />
    </div>
  </ProjectProvider>
);

export default HomePage;
