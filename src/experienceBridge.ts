import {createContext,useContext} from 'react';
import type {Actor,LearningState,LessonSession} from './experienceLogic';
export type ExperienceValue={state:LearningState;actor:Actor;session?:LessonSession;warning:string;update:(fn:(s:LearningState)=>LearningState)=>boolean;importData:(v:unknown)=>boolean;clear:()=>void};
export const ExperienceContext=createContext<ExperienceValue|null>(null);
export function useExperience(){const x=useContext(ExperienceContext);if(!x)throw Error('Learning provider missing');return x;}
