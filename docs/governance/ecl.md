# ECL

ECL governs provenance and trust. It attests what entered the pipe. It
does not decide what the world should become.

Trust order, frozen:

```
claimed < observed < attested
```

Unattested evidence cannot cross the ECL gate. MCGL checks
`envelopeIntact` and `meetsTrust` before it reads a proposal.

Implementation: `src/lib/cix/ecl.ts`.
