import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
 imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  glowX = 30;
  glowY = 20;
new: any;

  @HostListener('mousemove', ['$event'])
  onMove(e: MouseEvent) {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    this.glowX = Math.round((e.clientX / w) * 100);
    this.glowY = Math.round((e.clientY / h) * 100);
  }

  features = [
    { t: 'Smart Groups', d: 'Unda vikundi, roles, na members kwa haraka.' },
    { t: 'Cycles & Rounds', d: 'Fuata rounds, contributions, na progress live.' },
    { t: 'Secure Payouts', d: 'Confirm payout kwa utaratibu na uwazi.' },
    { t: 'Mobile Ready', d: 'Inafanya kazi vizuri kwenye simu na desktop.' },
  ];

  steps = [
    { n: '01', t: 'Create group', d: 'Owner anaanzisha group na settings.' },
    { n: '02', t: 'Start cycle', d: 'Chagua amount na order ya payout.' },
    { n: '03', t: 'Track & payout', d: 'Contribute, confirm, na history.' },
  ];

}
