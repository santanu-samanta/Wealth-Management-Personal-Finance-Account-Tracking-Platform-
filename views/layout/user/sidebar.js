<ul class="navbar-nav sidebar sidebar-dark accordion" id="accordionSidebar" style="background-color: rgb(65, 128, 107);">

    <!-- Sidebar - Brand -->
    <a class="sidebar-brand d-flex align-items-center justify-content-center" href="/dashboard">
        <div class="sidebar-brand-icon">
             <i class="fas fa-chart-line"></i> Placerly
        </div>
    </a>

    <hr class="sidebar-divider my-0">

    <!-- Dashboard -->
    <li class="nav-item active">
        <a class="nav-link" href="/dashboard">
            <i class="fas fa-fw fa-tachometer-alt"></i>
            <span>Dashboard</span>
        </a>
    </li>

    <hr class="sidebar-divider">
    <div class="sidebar-heading">Finance Management</div>

    <!-- Assets -->
    <li class="nav-item">
        <a class="nav-link collapsed" href="#" data-toggle="collapse" data-target="#collapseAssets" aria-expanded="false" aria-controls="collapseAssets">
            <i class="fas fa-fw fa-piggy-bank"></i>
            <span>Assets</span>
        </a>
        <div id="collapseAssets" class="collapse" data-parent="#accordionSidebar">
            <div class="bg-white py-2 collapse-inner rounded">
                <a class="collapse-item" href="/add-assets">Add Asset</a>
                <a class="collapse-item" href="/assets-details">Assets</a>
                
            </div>
        </div>
    </li>

    <!-- Debts -->
    <li class="nav-item">
        <a class="nav-link collapsed" href="#" data-toggle="collapse" data-target="#collapseDebts" aria-expanded="false" aria-controls="collapseDebts">
            <i class="fas fa-fw fa-credit-card"></i>
            <span>Debts</span>
        </a>
        <div id="collapseDebts" class="collapse" data-parent="#accordionSidebar">
            <div class="bg-white py-2 collapse-inner rounded">
                <a class="collapse-item" href="/debts/add">Add Debt</a>
                <a class="collapse-item" href="/debts">Debts</a>
            </div>
        </div>
    </li>

    <!-- Insurances -->
    <li class="nav-item">
        <a class="nav-link collapsed" href="#" data-toggle="collapse" data-target="#collapseInsurances" aria-expanded="false" aria-controls="collapseInsurances">
            <i class="fas fa-fw fa-shield-alt"></i>
            <span>Insurances</span>
        </a>
        <div id="collapseInsurances" class="collapse" data-parent="#accordionSidebar">
            <div class="bg-white py-2 collapse-inner rounded">
                <a class="collapse-item" href="/add-insurance">Add Insurance</a>
                <a class="collapse-item" href="/insurances">Insurances</a>
            </div>
        </div>
    </li>

    <!-- Utilities -->
    <li class="nav-item">
        <a class="nav-link collapsed" href="#" data-toggle="collapse" data-target="#collapseUtilities" aria-expanded="false" aria-controls="collapseUtilities">
            <i class="fas fa-fw fa-bolt"></i>
            <span>Utilities</span>
        </a>
        <div id="collapseUtilities" class="collapse" data-parent="#accordionSidebar">
            <div class="bg-white py-2 collapse-inner rounded">
                <a class="collapse-item" href="/add-utlities">Add Utility</a>
                <a class="collapse-item" href="/utilities">utilities</a>
            </div>
        </div>
    </li>

    <!-- Transition -->
    <li class="nav-item">
        <a class="nav-link collapsed" href="#" data-toggle="collapse" data-target="#collapseTransition" aria-expanded="false" aria-controls="collapseTransition">
            <i class="fas fa-fw fa-exchange-alt"></i>
            <span>Transition</span>
        </a>
        <div id="collapseTransition" class="collapse" data-parent="#accordionSidebar">
            <div class="bg-white py-2 collapse-inner rounded">
                <a class="collapse-item" href="/transition/addfrom">Transition</a>
            </div>
        </div>
    </li>
    <hr class="sidebar-divider">
    <div class="sidebar-heading">Settings</div>

    <!-- Profile -->
    <li class="nav-item">
        <a class="nav-link" href="/profile">
            <i class="fas fa-fw fa-user"></i>
            <span>Profile</span>
        </a>
    </li>
   
    <li class="nav-item">
        <a class="nav-link" href="/update-password">
            <i class="fas fa-fw fa-key"></i>
            <span>Update Password</span>
        </a>
    </li>
    <li class="nav-item">
        <a class="nav-link text-danger" href="/delete-profile">
            <i class="fas fa-fw fa-trash"></i>
            <span>Delete Account</span>
        </a>
    </li>

    <!-- Logout -->
    <li class="nav-item">
        <a class="nav-link" href="/logout">
            <i class="fas fa-fw fa-sign-out-alt"></i>
            <span>Logout</span>
        </a>
    </li>

    <hr class="sidebar-divider d-none d-md-block">

    <!-- Sidebar Toggler -->
    <div class="text-center d-none d-md-inline">
        <button class="rounded-circle border-0" id="sidebarToggle"></button>
    </div>

</ul>