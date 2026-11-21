# Existing compiler cutover

Read when a compiler already owns the project's production tokens: a Style Dictionary or Terrazzo config, or an existing `tokens:build` script.

One engine owns audit and compilation, so a clean checkout builds with Node alone. A project with a working compiler is not broken; replacing it is a reviewed cutover, never a side effect of setup.

## Inspect

Record the existing compiler's script, config, output paths and custom transforms. Do not read its results as the new authority yet.

## Plan

Add to the consolidated plan: the proposed cutover, the obsolete files it would retire, and any custom transform that has no engine equivalent. The human confirms the cutover with the rest of the plan; without that confirmation the existing compiler stays the production writer and no engine script replaces it.

## Install

Replace production ownership with the engine command and retire only the files identified in the plan. If a required custom transform has no equivalent, stop that cutover and report the missing mapping. Do not install a second compiler to cover the gap, and do not leave two production writers.

## Report

State which compiler writes production output after this run. When the cutover stopped, record no `Application target` values for a setup that did not happen.
