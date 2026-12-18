import {Euler,Quaternion,Vector3} from 'three';
import type {Step} from '../types';
import {POSE_EULER} from '../plan/math';

export function naturalWorkPose(step:Step){
  return (step.assembly?.rotation?new Quaternion().setFromEuler(new Euler(...step.assembly.rotation)):new Quaternion())
    .multiply(new Quaternion().setFromEuler(new Euler(...POSE_EULER[step.pose])));
}

/** Rotate the working component, leaving every part's assembly coordinates untouched. */
export function installationWorkPose(step:Step){
  const base=naturalWorkPose(step),from=step.assembly?.installFrom;
  if(!from)return base;
  const approach=new Vector3(...from).normalize().applyQuaternion(base),up=new Vector3(0,1,0);
  // A half turn around the workbench's long horizontal axis keeps left/right legible.
  const half=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI);
  const turn=approach.dot(up)<-.9999?new Quaternion().setFromUnitVectors(approach.clone().applyQuaternion(half),up).multiply(half):new Quaternion().setFromUnitVectors(approach,up);
  return turn.multiply(base);
}

export function assemblyClock(time:number,dt:number,speed:number,paused:boolean,turning:boolean){
  return paused||turning?time:time+dt*speed;
}
