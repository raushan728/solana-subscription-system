use anchor_lang::prelude::*;
use anchor_lang::system_program::{self, Transfer};
declare_id!("6CCzb1XqQR1ARmjfXw4CBsJgYpi4J9eovFHuSQXe8TWt");

#[program]
pub mod solana_subscription_system {
    use super::*;
    pub fn create_plan(ctx: Context<CreatePlan>, price: u64, duration_seconds: i64) -> Result<()> {
        let plan = &mut ctx.accounts.plan;
        plan.owner = ctx.accounts.owner.key();
        plan.price = price;
        plan.duration_seconds = duration_seconds;
        plan.is_active = true;
        msg!("Subscription plan created with price {} lamports for {} seconds.", price, duration_seconds);
        Ok(())
    }


    pub fn subscribe(ctx: Context<Subscribe>) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;
        let plan = &ctx.accounts.plan;
        let clock = Clock::get()?;

        let transfer_instruction = Transfer {
            from: ctx.accounts.user.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
        );
        system_program::transfer(cpi_context, plan.price)?;
        subscription.user = ctx.accounts.user.key();
        subscription.plan = plan.key();
        subscription.start_timestamp = clock.unix_timestamp;
        subscription.next_billing_timestamp = clock.unix_timestamp.checked_add(plan.duration_seconds).unwrap();
        subscription.is_active = true;
        
        msg!("User {} subscribed to plan {}.", subscription.user, subscription.plan);
        Ok(())
    }

    pub fn trigger_billing(ctx: Context<TriggerBilling>) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;
        let plan = &ctx.accounts.plan;
        let clock = Clock::get()?;


        require_keys_eq!(ctx.accounts.service_provider.key(), plan.owner, ErrorCode::InvalidOwner);

    
        require!(clock.unix_timestamp >= subscription.next_billing_timestamp, ErrorCode::BillingNotDue);
        require!(subscription.is_active, ErrorCode::SubscriptionInactive);


        let amount_to_release = plan.price;
        let plan_key = plan.key();
        let seeds = &[b"vault".as_ref(), plan_key.as_ref(), &[ctx.bumps.vault]];
        let signer = &[&seeds[..]];

        let transfer_instruction = Transfer {
            from: ctx.accounts.vault.to_account_info(),
            to: ctx.accounts.service_provider.to_account_info(),
        };
        let cpi_context = CpiContext::new_with_signer(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
            signer
        );
        system_program::transfer(cpi_context, amount_to_release)?;

        subscription.next_billing_timestamp = subscription.next_billing_timestamp.checked_add(plan.duration_seconds).unwrap();

        msg!("Billing triggered. {} lamports released to service provider.", amount_to_release);
        Ok(())
    }


    pub fn cancel_subscription(ctx: Context<CancelSubscription>) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;
        subscription.is_active = false;
        msg!("Subscription cancelled for user {}.", subscription.user);
        Ok(())
    }
}



#[derive(Accounts)]
#[instruction(price: u64, duration_seconds: i64)]
pub struct CreatePlan<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + 32 + 8 + 8 + 1, 
        seeds = [b"plan", owner.key().as_ref()],
        bump
    )]
    pub plan: Account<'info, PlanAccount>,
    #[account(mut)]
    pub owner: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Subscribe<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + 32 + 32 + 8 + 8 + 1, 
        seeds = [b"subscription", user.key().as_ref(), plan.key().as_ref()],
        bump
    )]
    pub subscription: Account<'info, SubscriptionAccount>,
    #[account(
        seeds = [b"plan", plan.owner.as_ref()],
        bump,
    )]
    pub plan: Account<'info, PlanAccount>,
    #[account(
        init_if_needed,
        payer = user,
        space = 8,
        seeds = [b"vault", plan.key().as_ref()],
        bump
    )]
    /// CHECK: This is safe because we are creating it as a PDA.
    pub vault: UncheckedAccount<'info>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct TriggerBilling<'info> {
    #[account(mut, has_one = plan)]
    pub subscription: Account<'info, SubscriptionAccount>,
    pub plan: Account<'info, PlanAccount>,
    #[account(mut)]
    /// CHECK: This is safe because we check that this key equals the `plan.owner`
    /// in the instruction logic using `require_keys_eq!`.
    pub service_provider: AccountInfo<'info>,
    #[account(
        mut,
        seeds = [b"vault", plan.key().as_ref()],
        bump
    )]
    /// CHECK: This is safe because we are creating it as a PDA.
    pub vault: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CancelSubscription<'info> {
    #[account(
        mut,
        has_one = user
    )]
    pub subscription: Account<'info, SubscriptionAccount>,
    pub user: Signer<'info>,
}

        

#[account]
pub struct PlanAccount {
    pub owner: Pubkey   ,
    pub price: u64,
    pub duration_seconds: i64,
    pub is_active: bool,
}

#[account]
pub struct SubscriptionAccount {
    pub user: Pubkey,
    pub plan: Pubkey,
    pub start_timestamp: i64,
    pub next_billing_timestamp: i64,
    pub is_active: bool,
}



#[error_code]
pub enum ErrorCode {
    #[msg("Billing is not due yet.")]
    BillingNotDue,
    #[msg("The subscription is currently inactive.")]
    SubscriptionInactive,
    #[msg("The provided service provider is not the owner of the plan.")]
    InvalidOwner,
}